import { ReactNode } from 'react'

type BadgeTone = 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet' | 'slate'

interface StatusBadgeProps {
  tone?: BadgeTone
  children: ReactNode
  dot?: boolean
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  cyan: 'border-[#22D3EE]/30 bg-[#22D3EE]/10 text-[#22D3EE]',
  emerald: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  amber: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  rose: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  violet: 'border-[#8B5CF6]/30 bg-[#8B5CF6]/10 text-[#C4B5FD]',
  slate: 'border-[#233149] bg-[#17243A] text-[#94A3B8]',
}

const DOT_CLASSES: Record<BadgeTone, string> = {
  cyan: 'bg-[#22D3EE]',
  emerald: 'bg-emerald-400',
  amber: 'bg-amber-400',
  rose: 'bg-rose-400',
  violet: 'bg-[#8B5CF6]',
  slate: 'bg-[#94A3B8]',
}

export function StatusBadge({ tone = 'slate', children, dot = false }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONE_CLASSES[tone]}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[tone]}`} />}
      {children}
    </span>
  )
}
