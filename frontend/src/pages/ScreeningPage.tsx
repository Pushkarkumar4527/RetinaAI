import { AlertTriangle, Download, Loader2, Play, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { downloadReport, gradeImage } from '../api/client'
import { ProbabilityChart } from '../components/charts/ProbabilityChart'
import { GradCamViewer } from '../components/explainability/GradCamViewer'
import { GradeSummaryCard } from '../components/results/GradeSummaryCard'
import { QualityGateCard } from '../components/results/QualityGateCard'
import { ImageDropzone } from '../components/upload/ImageDropzone'
import { useScreeningHistory } from '../hooks/useScreeningHistory'
import { GradeResponse, ValidatedImageInfo } from '../types/screening'
import { validateImageFile } from '../utils/fileValidation'

export function ScreeningPage() {
  const { addEntry } = useScreeningHistory()

  const [selectedImage, setSelectedImage] = useState<ValidatedImageInfo | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [downloadingPdf, setDownloadingPdf] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [pdfError, setPdfError] = useState<string | null>(null)
  const [result, setResult] = useState<GradeResponse | null>(null)
  const [qualityOverridden, setQualityOverridden] = useState(false)

  const activeRequestRef = useRef<AbortController | null>(null)
  const previewUrlRef = useRef<string | null>(null)

  useEffect(() => {
    previewUrlRef.current = selectedImage?.previewUrl ?? null
  }, [selectedImage])

  useEffect(() => {
    return () => {
      activeRequestRef.current?.abort()
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
    }
  }, [])

  const clearSelection = () => {
    activeRequestRef.current?.abort()
    if (selectedImage) {
      URL.revokeObjectURL(selectedImage.previewUrl)
    }
    setSelectedImage(null)
    setValidationError(null)
    setResult(null)
    setApiError(null)
    setPdfError(null)
    setQualityOverridden(false)
  }

  const handleFileSelected = async (file: File) => {
    setValidationError(null)
    setApiError(null)
    setPdfError(null)

    try {
      const validated = await validateImageFile(file)
      if (selectedImage) {
        URL.revokeObjectURL(selectedImage.previewUrl)
      }
      setSelectedImage(validated)
      setResult(null)
      setQualityOverridden(false)
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Invalid image file.')
    }
  }

  const runAnalysis = async (skipQualityGate: boolean) => {
    if (!selectedImage || analyzing) return

    activeRequestRef.current?.abort()
    const controller = new AbortController()
    activeRequestRef.current = controller

    setAnalyzing(true)
    setApiError(null)
    setPdfError(null)

    try {
      const response = await gradeImage(selectedImage.file, skipQualityGate, controller.signal)
      setResult(response)
      setQualityOverridden(skipQualityGate && !response.usable)
      if (response.grade !== null) {
        addEntry(response, selectedImage.file.name, skipQualityGate && !response.usable)
      }
    } catch (err) {
      if (controller.signal.aborted) return
      setApiError(err instanceof Error ? err.message : 'Analysis failed.')
    } finally {
      if (!controller.signal.aborted) {
        setAnalyzing(false)
      }
    }
  }

  const handleDownloadPdf = async () => {
    if (!selectedImage || downloadingPdf) return

    setDownloadingPdf(true)
    setPdfError(null)

    try {
      const { blob, filename } = await downloadReport(selectedImage.file, qualityOverridden)
      const blobUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'Failed to generate PDF report.')
    } finally {
      setDownloadingPdf(false)
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#F8FAFC]">
              Upload Retinal Fundus Photograph
            </h2>
            <p className="text-xs text-[#94A3B8]">
              Supports JPG, JPEG, and PNG images up to 20 MB. Validation runs locally before upload.
            </p>
          </div>
          {selectedImage && (
            <button
              type="button"
              disabled={analyzing}
              onClick={clearSelection}
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#233149] bg-[#0B1220] px-3 py-1.5 text-xs font-medium text-[#94A3B8] transition hover:text-[#F8FAFC] disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>

        <div className="mt-4">
          <ImageDropzone
            selectedImage={selectedImage}
            validationError={validationError}
            disabled={analyzing}
            onFileSelected={handleFileSelected}
            onRemove={clearSelection}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#233149] pt-4">
          <div className="text-xs text-[#94A3B8]">
            {selectedImage
              ? 'Ready to run quality gate, 512 × 512 preprocessing, EfficientNet-B0 inference, and Grad-CAM.'
              : 'Select a retinal fundus photograph to enable analysis.'}
          </div>
          <button
            type="button"
            disabled={!selectedImage || analyzing}
            onClick={() => void runAnalysis(false)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#22D3EE] px-5 py-2.5 text-sm font-semibold text-[#080D19] transition hover:bg-[#22D3EE]/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {analyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing Retinal Image...
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                Analyze Image
              </>
            )}
          </button>
        </div>
      </section>

      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <div>
            <div className="font-semibold">Inference Request Failed</div>
            <p className="mt-1">{apiError}</p>
          </div>
        </div>
      )}

      {result && selectedImage && (
        <div className="space-y-6">
          <QualityGateCard
            usable={result.usable}
            metrics={result.quality_metrics}
            reasons={result.quality_reasons}
            qualityOverridden={qualityOverridden}
            analyzing={analyzing}
            onOverrideAnalyze={
              !result.usable && result.grade === null ? () => void runAnalysis(true) : undefined
            }
          />

          {result.grade !== null && (
            <>
              <GradeSummaryCard result={result} />

              <ProbabilityChart
                classProbs={result.class_probs}
                predictedGrade={result.grade}
                calibrated={result.calibrated}
              />

              <GradCamViewer
                originalUrl={selectedImage.previewUrl}
                preprocessedDataUrl={result.preprocessed_image}
                camOverlayDataUrl={result.cam_overlay}
              />
            </>
          )}

          <section className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#F8FAFC]">
                  {result.grade !== null ? '4. Screening Report Export (PDF)' : 'Quality Rejection Report (PDF)'}
                </h3>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  {result.grade !== null
                    ? 'Generates a single-page ReportLab PDF with preprocessed input, Grad-CAM overlay, predicted grade, probabilities, and research disclaimer.'
                    : 'Generates a ReportLab PDF documenting the quality-gate rejection metrics and recapture reasons.'}
                </p>
              </div>
              <button
                type="button"
                disabled={downloadingPdf || analyzing}
                onClick={() => void handleDownloadPdf()}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#3B82F6]/40 bg-[#3B82F6]/15 px-4 py-2.5 text-xs font-semibold text-[#F8FAFC] transition hover:bg-[#3B82F6]/25 disabled:opacity-50"
              >
                {downloadingPdf ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating PDF...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 text-[#22D3EE]" />
                    Download Screening Report
                  </>
                )}
              </button>
            </div>

            {pdfError && (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200"
              >
                {pdfError}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
