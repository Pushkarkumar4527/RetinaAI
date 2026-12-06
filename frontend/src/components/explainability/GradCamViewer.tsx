import { Columns, Info, Maximize2, SlidersHorizontal, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { LightboxModal } from '../common/LightboxModal'

interface GradCamViewerProps {
  originalUrl: string
  preprocessedDataUrl: string | null
  camOverlayDataUrl: string | null
}

type ViewMode = 'side-by-side' | 'slider'

export function GradCamViewer({
  originalUrl,
  preprocessedDataUrl,
  camOverlayDataUrl,
}: GradCamViewerProps) {
  const [mode, setMode] = useState<ViewMode>('side-by-side')
  const [sliderPct, setSliderPct] = useState(50)
  const [sliderBase, setSliderBase] = useState<'preprocessed' | 'original'>('preprocessed')
  const [zoomed, setZoomed] = useState<{ src: string; title: string; subtitle: string } | null>(
    null,
  )

  if (!preprocessedDataUrl || !camOverlayDataUrl) {
    return null
  }

  const panels = [
    {
      title: 'Original Uploaded Image',
      subtitle: 'Raw fundus capture as uploaded',
      src: originalUrl,
    },
    {
      title: 'Preprocessed Input (512 × 512)',
      subtitle: 'Crop from gray + circle crop + Ben Graham enhancement',
      src: preprocessedDataUrl,
    },
    {
      title: 'Grad-CAM Attention Overlay',
      subtitle: 'Model attention over backbone.bn2 blended onto preprocessed input',
      src: camOverlayDataUrl,
    },
  ]

  const baseImage = sliderBase === 'preprocessed' ? preprocessedDataUrl : originalUrl

  return (
    <div className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-5 w-5 text-[#8B5CF6]" />
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">
              3. Grad-CAM Visual Explainability &amp; Preprocessing Comparison
            </h3>
            <p className="text-xs text-[#94A3B8]">
              Inspect raw input, Ben Graham preprocessing, and Grad-CAM attention side-by-side or
              with an interactive divider.
            </p>
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-[#233149] bg-[#0B1220] p-1">
          <button
            type="button"
            onClick={() => setMode('side-by-side')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              mode === 'side-by-side'
                ? 'bg-[#22D3EE]/15 text-[#22D3EE]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <Columns className="h-3.5 w-3.5" />
            Side-by-Side
          </button>
          <button
            type="button"
            onClick={() => setMode('slider')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              mode === 'slider'
                ? 'bg-[#22D3EE]/15 text-[#22D3EE]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Before / After Slider
          </button>
        </div>
      </div>

      {mode === 'side-by-side' ? (
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {panels.map((panel) => (
            <div
              key={panel.title}
              className="group overflow-hidden rounded-xl border border-[#233149] bg-[#0B1220]"
            >
              <div className="relative aspect-square w-full bg-[#080D19]">
                <img
                  src={panel.src}
                  alt={panel.title}
                  className="h-full w-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => setZoomed(panel)}
                  aria-label={`Zoom ${panel.title}`}
                  className="absolute right-2.5 top-2.5 rounded-lg border border-[#233149] bg-[#080D19]/85 p-1.5 text-[#F8FAFC] opacity-90 transition hover:border-[#22D3EE] hover:text-[#22D3EE]"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="border-t border-[#233149] p-3">
                <div className="text-xs font-semibold text-[#F8FAFC]">{panel.title}</div>
                <div className="mt-0.5 text-[11px] text-[#94A3B8]">{panel.subtitle}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-[#94A3B8]">Compare Grad-CAM against:</span>
              <button
                type="button"
                onClick={() => setSliderBase('preprocessed')}
                className={`rounded-lg border px-2.5 py-1 font-medium transition ${
                  sliderBase === 'preprocessed'
                    ? 'border-[#22D3EE]/40 bg-[#22D3EE]/10 text-[#22D3EE]'
                    : 'border-[#233149] bg-[#0B1220] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                Preprocessed (Aligned)
              </button>
              <button
                type="button"
                onClick={() => setSliderBase('original')}
                className={`rounded-lg border px-2.5 py-1 font-medium transition ${
                  sliderBase === 'original'
                    ? 'border-[#22D3EE]/40 bg-[#22D3EE]/10 text-[#22D3EE]'
                    : 'border-[#233149] bg-[#0B1220] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                Original Image
              </button>
            </div>
            <span className="text-[#94A3B8]">Split: {sliderPct}%</span>
          </div>

          <div className="relative mx-auto aspect-square max-w-lg overflow-hidden rounded-xl border border-[#233149] bg-[#080D19]">
            <img
              src={camOverlayDataUrl}
              alt="Grad-CAM Overlay"
              className="absolute inset-0 h-full w-full object-contain"
            />
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
            >
              <img
                src={baseImage}
                alt={sliderBase === 'preprocessed' ? 'Preprocessed input' : 'Original input'}
                className="h-full w-full object-contain"
              />
            </div>
            <div
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#22D3EE]"
              style={{ left: `${sliderPct}%` }}
            />
            <span className="pointer-events-none absolute left-3 top-3 rounded bg-[#080D19]/80 px-2 py-0.5 text-[11px] font-medium text-[#F8FAFC]">
              {sliderBase === 'preprocessed' ? 'Preprocessed' : 'Original'}
            </span>
            <span className="pointer-events-none absolute right-3 top-3 rounded bg-[#080D19]/80 px-2 py-0.5 text-[11px] font-medium text-[#22D3EE]">
              Grad-CAM
            </span>
          </div>

          <div className="mx-auto max-w-lg">
            <input
              type="range"
              min={0}
              max={100}
              value={sliderPct}
              onChange={(e) => setSliderPct(Number(e.target.value))}
              aria-label="Comparison slider"
              className="w-full accent-[#22D3EE]"
            />
          </div>
        </div>
      )}

      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-4 py-3 text-xs text-[#F8FAFC]/90">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8B5CF6]" />
        <p className="leading-relaxed">
          <strong>Explainability Limitation:</strong> Grad-CAM highlights image regions that
          strongly influenced the classifier&apos;s predicted score. Highlighted regions are{' '}
          <em>not</em> confirmed clinical lesions, do not locate small microaneurysms reliably at
          512 × 512 resolution, and do not constitute definitive proof of medical reasoning.
        </p>
      </div>

      <LightboxModal
        src={zoomed?.src ?? null}
        title={zoomed?.title ?? ''}
        subtitle={zoomed?.subtitle}
        onClose={() => setZoomed(null)}
      />
    </div>
  )
}
