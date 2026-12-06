import {
  ArrowRight,
  Brain,
  CheckSquare,
  Clock,
  Cpu,
  History,
  ScanEye,
  Sliders,
  Sparkles,
  Upload,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { SystemStatusCards } from '../components/dashboard/SystemStatusCards'
import { StatusBadge } from '../components/common/StatusBadge'
import { BackendHealthState } from '../hooks/useBackendHealth'
import { useScreeningHistory } from '../hooks/useScreeningHistory'
import { DR_GRADES } from '../utils/constants'

interface DashboardPageProps {
  healthState: BackendHealthState
}

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Upload Fundus Image',
    desc: 'Accepts JPG, JPEG, or PNG retinal photographs up to 20 MB with browser decode checks.',
    icon: Upload,
  },
  {
    step: '02',
    title: 'Quality Assessment',
    desc: 'Checks sharpness, mean brightness, crushed dark/bright pixels, and retinal FOV coverage.',
    icon: CheckSquare,
  },
  {
    step: '03',
    title: 'Preprocessing',
    desc: 'Applies crop-from-gray, inscribed circle mask, Ben Graham contrast normalisation, and 512 × 512 resize.',
    icon: Sliders,
  },
  {
    step: '04',
    title: 'AI Grading',
    desc: 'EfficientNet-B0 classifies severity across five ICDR grades and computes referable DR status.',
    icon: Brain,
  },
  {
    step: '05',
    title: 'Explainability',
    desc: 'Generates a Grad-CAM attention overlay and a downloadable ReportLab PDF screening summary.',
    icon: Sparkles,
  },
]

export function DashboardPage({ healthState }: DashboardPageProps) {
  const { entries } = useScreeningHistory()
  const recentEntries = entries.slice(0, 5)

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[#233149] bg-gradient-to-br from-[#111B2D] via-[#111B2D] to-[#0B1220] p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <StatusBadge tone="cyan">Explainable Research Screening Prototype</StatusBadge>
            <h2 className="text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl">
              RetinaAI — Diabetic Retinopathy Screening Dashboard
            </h2>
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              Analyse retinal fundus photographs through an automated quality gate, Ben Graham
              preprocessing, 5-class EfficientNet-B0 severity grading, Grad-CAM visual attention
              maps, and PDF report generation powered by the local FastAPI inference engine.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              to="/screen"
              className="inline-flex items-center gap-2 rounded-xl bg-[#22D3EE] px-5 py-3 text-sm font-semibold text-[#080D19] transition hover:bg-[#22D3EE]/90"
            >
              <ScanEye className="h-4 w-4" />
              New Screening
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/model"
              className="inline-flex items-center gap-2 rounded-xl border border-[#233149] bg-[#0B1220] px-4 py-3 text-sm font-medium text-[#F8FAFC] transition hover:border-[#3B82F6]/60 hover:bg-[#17243A]"
            >
              <Cpu className="h-4 w-4 text-[#22D3EE]" />
              Model Details
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[#94A3B8]">
            Live System Status
          </h3>
          {healthState.lastChecked && (
            <span className="text-xs text-[#94A3B8]">
              Last checked: {healthState.lastChecked.toLocaleTimeString()}
            </span>
          )}
        </div>
        <SystemStatusCards healthState={healthState} />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5 lg:col-span-1">
          <h3 className="text-sm font-semibold text-[#F8FAFC]">About the Model</h3>
          <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
            Configured for CPU-friendly screening inference without requiring local GPU hardware.
          </p>

          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-[#233149] bg-[#0B1220] px-3.5 py-2.5">
              <dt className="text-[#94A3B8]">Architecture</dt>
              <dd className="font-semibold text-[#F8FAFC]">EfficientNet-B0 (timm)</dd>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#233149] bg-[#0B1220] px-3.5 py-2.5">
              <dt className="text-[#94A3B8]">Grading Task</dt>
              <dd className="font-semibold text-[#F8FAFC]">5-Class ICDR (0–4)</dd>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#233149] bg-[#0B1220] px-3.5 py-2.5">
              <dt className="text-[#94A3B8]">Explainability</dt>
              <dd className="font-semibold text-[#F8FAFC]">Grad-CAM (bn2 layer)</dd>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#233149] bg-[#0B1220] px-3.5 py-2.5">
              <dt className="text-[#94A3B8]">Input Resolution</dt>
              <dd className="font-semibold text-[#F8FAFC]">512 × 512 RGB</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-[#F8FAFC]">End-to-End Inference Workflow</h3>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Every uploaded image passes through the same pipeline used by the Python CLI and FastAPI
            service.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {WORKFLOW_STEPS.map(({ step, title, desc, icon: Icon }) => (
              <div
                key={step}
                className="flex flex-col rounded-xl border border-[#233149] bg-[#0B1220] p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#22D3EE]">{step}</span>
                  <Icon className="h-4 w-4 text-[#3B82F6]" />
                </div>
                <div className="mt-2.5 text-xs font-semibold text-[#F8FAFC]">{title}</div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#94A3B8]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#22D3EE]" />
            <h3 className="text-sm font-semibold text-[#F8FAFC]">
              Recent Screening Activity (Browser-Local)
            </h3>
          </div>
          {entries.length > 0 && (
            <Link to="/history" className="text-xs font-medium text-[#22D3EE] hover:underline">
              View all ({entries.length})
            </Link>
          )}
        </div>

        {recentEntries.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#233149] bg-[#0B1220]/70 px-4 py-10 text-center">
            <Clock className="h-7 w-7 text-[#94A3B8]" />
            <p className="mt-3 text-sm font-medium text-[#F8FAFC]">
              No local screenings recorded yet
            </p>
            <p className="mt-1 max-w-md text-xs text-[#94A3B8]">
              Run an analysis on the New Screening page to see real prediction summaries stored
              locally in this browser.
            </p>
            <Link
              to="/screen"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-4 py-2 text-xs font-semibold text-[#22D3EE] transition hover:bg-[#22D3EE]/20"
            >
              Start First Screening
            </Link>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#233149] text-[#94A3B8]">
                  <th className="pb-2.5 pr-4 font-medium">File</th>
                  <th className="pb-2.5 pr-4 font-medium">Grade</th>
                  <th className="pb-2.5 pr-4 font-medium">Referable</th>
                  <th className="pb-2.5 pr-4 font-medium">Confidence</th>
                  <th className="pb-2.5 font-medium">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#233149]/60">
                {recentEntries.map((item) => {
                  const meta = DR_GRADES.find((g) => g.grade === item.grade)
                  return (
                    <tr key={item.prediction_id} className="hover:bg-[#17243A]/40">
                      <td className="py-2.5 pr-4 font-medium text-[#F8FAFC]">{item.filename}</td>
                      <td className="py-2.5 pr-4">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                            meta?.badgeClass ?? 'border-[#233149] text-[#F8FAFC]'
                          }`}
                        >
                          Grade {item.grade}: {meta?.displayName ?? item.grade_name}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4">
                        <StatusBadge tone={item.referable ? 'amber' : 'emerald'}>
                          {item.referable ? 'Yes' : 'No'}
                        </StatusBadge>
                      </td>
                      <td className="py-2.5 pr-4 text-[#F8FAFC]">
                        {item.confidence !== null ? `${(item.confidence * 100).toFixed(2)}%` : '—'}
                      </td>
                      <td className="py-2.5 text-[#94A3B8]">
                        {new Date(item.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
