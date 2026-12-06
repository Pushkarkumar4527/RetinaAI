export const RESEARCH_DISCLAIMER =
  'Research prototype only. NOT a medical device and NOT a substitute for clinical judgement. Every result requires confirmation by a qualified ophthalmologist before any care decision is made.'

export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024 // 20 MiB

export const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png'] as const
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png'] as const

export interface DrGradeMeta {
  grade: number
  apiName: string
  displayName: string
  shortName: string
  description: string
  referable: boolean
  badgeClass: string
  barColor: string
}

export const DR_GRADES: DrGradeMeta[] = [
  {
    grade: 0,
    apiName: 'No DR',
    displayName: 'No DR',
    shortName: '0 · No DR',
    description: 'No visible signs of diabetic retinopathy.',
    referable: false,
    badgeClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    barColor: '#10B981',
  },
  {
    grade: 1,
    apiName: 'Mild',
    displayName: 'Mild NPDR',
    shortName: '1 · Mild',
    description: 'Mild non-proliferative diabetic retinopathy (microaneurysms only).',
    referable: false,
    badgeClass: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
    barColor: '#22D3EE',
  },
  {
    grade: 2,
    apiName: 'Moderate',
    displayName: 'Moderate NPDR',
    shortName: '2 · Moderate',
    description: 'Moderate non-proliferative diabetic retinopathy (referable).',
    referable: true,
    badgeClass: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    barColor: '#F59E0B',
  },
  {
    grade: 3,
    apiName: 'Severe',
    displayName: 'Severe NPDR',
    shortName: '3 · Severe',
    description: 'Severe non-proliferative diabetic retinopathy (referable).',
    referable: true,
    badgeClass: 'border-orange-500/30 bg-orange-500/10 text-orange-300',
    barColor: '#F97316',
  },
  {
    grade: 4,
    apiName: 'PDR',
    displayName: 'Proliferative DR (PDR)',
    shortName: '4 · PDR',
    description: 'Proliferative diabetic retinopathy (referable).',
    referable: true,
    badgeClass: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
    barColor: '#F43F5E',
  },
]
