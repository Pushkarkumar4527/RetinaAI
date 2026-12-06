import { X } from 'lucide-react'
import { useEffect } from 'react'

interface LightboxModalProps {
  src: string | null
  title: string
  subtitle?: string
  onClose: () => void
}

export function LightboxModal({ src, title, subtitle, onClose }: LightboxModalProps) {
  useEffect(() => {
    if (!src) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [src, onClose])

  if (!src) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-[#233149] bg-[#111B2D] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#233149] px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">{title}</h3>
            {subtitle && <p className="text-xs text-[#94A3B8]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image zoom"
            className="rounded-lg border border-[#233149] bg-[#0B1220] p-1.5 text-[#94A3B8] transition hover:border-[#3B82F6]/50 hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex max-h-[78vh] items-center justify-center bg-[#080D19] p-4">
          <img
            src={src}
            alt={title}
            className="max-h-[72vh] w-auto rounded-lg object-contain"
          />
        </div>
      </div>
    </div>
  )
}
