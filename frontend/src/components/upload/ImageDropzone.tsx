import { FileImage, RefreshCw, Trash2, UploadCloud } from 'lucide-react'
import { ChangeEvent, DragEvent, useRef, useState } from 'react'
import { ValidatedImageInfo } from '../../types/screening'
import { formatBytes } from '../../utils/fileValidation'

interface ImageDropzoneProps {
  selectedImage: ValidatedImageInfo | null
  validationError: string | null
  disabled?: boolean
  onFileSelected: (file: File) => void
  onRemove: () => void
}

export function ImageDropzone({
  selectedImage,
  validationError,
  disabled = false,
  onFileSelected,
  onRemove,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0 || disabled) return
    onFileSelected(files[0])
  }

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (!disabled) setIsDragging(true)
  }

  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files)
    e.target.value = ''
  }

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
        className="hidden"
        onChange={onInputChange}
        disabled={disabled}
      />

      {!selectedImage ? (
        <div
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition ${
            isDragging
              ? 'border-[#22D3EE] bg-[#22D3EE]/10'
              : 'border-[#233149] bg-[#0B1220]/70 hover:border-[#3B82F6]/60 hover:bg-[#17243A]/40'
          }`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#22D3EE]/30 bg-[#22D3EE]/10 text-[#22D3EE]">
            <UploadCloud className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-[#F8FAFC]">
            Drag and drop a retinal fundus image
          </h3>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Accepts JPG, JPEG, or PNG up to 20 MB. Decoded locally before upload.
          </p>
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#080D19] transition hover:bg-[#22D3EE]/90 disabled:opacity-50"
          >
            Browse Files
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#233149] bg-[#0B1220]/80 p-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl border border-[#233149] bg-[#080D19] sm:w-44">
              <img
                src={selectedImage.previewUrl}
                alt={`Preview of ${selectedImage.file.name}`}
                className="h-full w-full object-contain"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <FileImage className="h-4 w-4 shrink-0 text-[#22D3EE]" />
                <span className="truncate text-sm font-semibold text-[#F8FAFC]">
                  {selectedImage.file.name}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg border border-[#233149] bg-[#111B2D] px-3 py-2">
                  <div className="text-[#94A3B8]">Dimensions</div>
                  <div className="mt-0.5 font-medium text-[#F8FAFC]">
                    {selectedImage.width} × {selectedImage.height} px
                  </div>
                </div>
                <div className="rounded-lg border border-[#233149] bg-[#111B2D] px-3 py-2">
                  <div className="text-[#94A3B8]">File Size</div>
                  <div className="mt-0.5 font-medium text-[#F8FAFC]">
                    {formatBytes(selectedImage.sizeBytes)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#233149] bg-[#111B2D] px-3 py-1.5 text-xs font-medium text-[#F8FAFC] transition hover:border-[#22D3EE]/50 hover:text-[#22D3EE] disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Replace Image
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={onRemove}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {validationError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
        >
          {validationError}
        </div>
      )}
    </div>
  )
}
