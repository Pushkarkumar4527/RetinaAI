import { AlertOctagon, CheckCircle, Eye, Layers, ShieldAlert, Target } from 'lucide-react'
import { DR_GRADES, RESEARCH_DISCLAIMER } from '../utils/constants'

const TECH_STACK = [
  { area: 'Core ML & Training', detail: 'Python 3.11, PyTorch, PyTorch Lightning, timm (EfficientNet-B0)' },
  { area: 'Image Processing', detail: 'OpenCV, Albumentations, Pillow, Ben Graham preprocessing' },
  { area: 'Explainability & Reporting', detail: 'pytorch-grad-cam (Grad-CAM), ReportLab PDF generation' },
  { area: 'Backend API', detail: 'FastAPI, Uvicorn, Pydantic, non-blocking CPU threadpool inference' },
  { area: 'Frontend Dashboard', detail: 'React, TypeScript, Vite, Tailwind CSS, Recharts, Lucide Icons' },
]

const OBJECTIVES = [
  'Provide a structured, quality-gated retinal fundus image screening workflow.',
  'Classify diabetic retinopathy across all five standard ICDR severity grades (0–4).',
  'Surface approximate visual model attention via Grad-CAM overlays beside preprocessed inputs.',
  'Generate reproducible, human-readable PDF screening reports with explicit uncertainty caveats.',
  'Maintain honest reporting of calibration status, dataset scope, and model limitations.',
]

export function AboutPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#233149] bg-[#111B2D] p-6">
        <div className="flex items-center gap-2.5">
          <Eye className="h-5 w-5 text-[#22D3EE]" />
          <h2 className="text-lg font-bold text-[#F8FAFC]">
            RetinaAI — Academic &amp; Research Prototype
          </h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
          RetinaAI is an individual research prototype exploring explainable deep-learning support
          for diabetic retinopathy (DR) screening from retinal fundus photographs. It is built for
          educational study, reproducibility, and responsible evaluation of medical-imaging ML
          workflows—not for autonomous clinical diagnosis.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[#233149] bg-[#0B1220] p-4">
            <h3 className="text-sm font-semibold text-[#F8FAFC]">Problem Statement</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
              Diabetic retinopathy can cause preventable vision loss when undetected, yet specialist
              review capacity is limited in many primary-care and screening settings. Furthermore,
              naive classifiers without quality gating, leakage-safe splitting, or visual
              explainability can silently fail on degraded images or overconfident predictions.
            </p>
          </div>
          <div className="rounded-xl border border-[#233149] bg-[#0B1220] p-4">
            <h3 className="text-sm font-semibold text-[#F8FAFC]">Proposed Solution</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
              A multi-stage CPU-capable screening pipeline combining an explicit image quality gate,
              Ben Graham illumination normalisation, EfficientNet-B0 five-grade classification,
              Grad-CAM explainability overlays, and automated PDF reporting behind a FastAPI + React
              interface.
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
          <div className="flex items-center gap-2.5">
            <Target className="h-5 w-5 text-[#22D3EE]" />
            <h3 className="text-base font-semibold text-[#F8FAFC]">Research Objectives</h3>
          </div>
          <ul className="mt-4 space-y-2.5">
            {OBJECTIVES.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-xs text-[#94A3B8]">
                <CheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#22D3EE]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
          <div className="flex items-center gap-2.5">
            <Layers className="h-5 w-5 text-[#3B82F6]" />
            <h3 className="text-base font-semibold text-[#F8FAFC]">Technology Stack</h3>
          </div>
          <dl className="mt-4 space-y-2.5 text-xs">
            {TECH_STACK.map((row) => (
              <div
                key={row.area}
                className="rounded-xl border border-[#233149] bg-[#0B1220] px-3.5 py-2.5"
              >
                <dt className="font-semibold text-[#F8FAFC]">{row.area}</dt>
                <dd className="mt-0.5 text-[#94A3B8]">{row.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
        <h3 className="text-base font-semibold text-[#F8FAFC]">
          Five Diabetic Retinopathy Severity Grades (ICDR Scale)
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#233149] bg-[#0B1220] text-[#94A3B8]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Grade</th>
                <th className="px-4 py-2.5 font-medium">Classification</th>
                <th className="px-4 py-2.5 font-medium">Referral Status</th>
                <th className="px-4 py-2.5 font-medium">Summary Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#233149]/60">
              {DR_GRADES.map((g) => (
                <tr key={g.grade}>
                  <td className="px-4 py-2.5 font-semibold text-[#F8FAFC]">{g.grade}</td>
                  <td className="px-4 py-2.5 font-medium text-[#F8FAFC]">{g.displayName}</td>
                  <td className="px-4 py-2.5">
                    <span className={g.referable ? 'text-amber-300' : 'text-emerald-300'}>
                      {g.referable ? 'Referable (Grade >= 2)' : 'Non-referable'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-[#94A3B8]">{g.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 text-amber-400" />
            <h3 className="text-base font-semibold text-[#F8FAFC]">
              Responsible AI &amp; Limitations
            </h3>
          </div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-[#94A3B8]">
            <li>
              Dataset scope is finite (APTOS 2019 single-grader labels) and does not represent all
              cameras, ethnicities, or clinical populations.
            </li>
            <li>
              Raw softmax confidence is uncalibrated unless a temperature-scaling sidecar has been
              fitted and verified.
            </li>
            <li>
              Non-referable predictions do not rule out retinal pathology or other ocular diseases
              (such as glaucoma or diabetic macular edema).
            </li>
            <li>
              All screening outputs require review and confirmation by a qualified ophthalmologist.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5">
          <div className="flex items-center gap-2.5">
            <AlertOctagon className="h-5 w-5 text-rose-400" />
            <h3 className="text-base font-semibold text-rose-200">Medical Disclaimer</h3>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-rose-100/90">{RESEARCH_DISCLAIMER}</p>
          <p className="mt-3 text-xs leading-relaxed text-rose-100/80">
            This software carries no FDA, CE, CDSCO, or other regulatory medical-device clearance.
          </p>
        </div>
      </section>
    </div>
  )
}
