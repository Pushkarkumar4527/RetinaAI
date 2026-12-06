import { Eye, HardDrive, History, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '../components/common/StatusBadge'
import { useScreeningHistory } from '../hooks/useScreeningHistory'
import { LocalHistoryEntry } from '../types/screening'
import { DR_GRADES } from '../utils/constants'

export function HistoryPage() {
  const { entries, removeEntry, clearAll } = useScreeningHistory()
  const [confirmClear, setConfirmClear] = useState(false)
  const [selected, setSelected] = useState<LocalHistoryEntry | null>(null)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-[#233149] bg-[#111B2D] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <HardDrive className="mt-0.5 h-5 w-5 shrink-0 text-[#22D3EE]" />
          <div>
            <h2 className="text-sm font-semibold text-[#F8FAFC]">
              Browser-Local Screening History
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Summaries below are stored exclusively in this browser&apos;s{' '}
              <code className="text-[#F8FAFC]">localStorage</code> (up to 50 recent entries). No
              server-side database exists, and neither retinal images nor identifiable patient data
              are stored.
            </p>
          </div>
        </div>

        {entries.length > 0 && (
          <div className="flex shrink-0 items-center gap-2">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    clearAll()
                    setSelected(null)
                    setConfirmClear(false)
                  }}
                  className="rounded-xl bg-rose-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-600"
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-xl border border-[#233149] bg-[#0B1220] px-3 py-2 text-xs font-medium text-[#94A3B8] hover:text-[#F8FAFC]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#233149] bg-[#111B2D]/60 px-6 py-16 text-center">
          <History className="h-9 w-9 text-[#94A3B8]" />
          <h3 className="mt-4 text-base font-semibold text-[#F8FAFC]">
            No Screening History in This Browser
          </h3>
          <p className="mt-1.5 max-w-md text-xs text-[#94A3B8]">
            Completed predictions from the New Screening page are automatically recorded locally so
            you can review past grade summaries.
          </p>
          <Link
            to="/screen"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#080D19] transition hover:bg-[#22D3EE]/90"
          >
            Go to New Screening
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="overflow-hidden rounded-2xl border border-[#233149] bg-[#111B2D] lg:col-span-2">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#233149] bg-[#0B1220] text-[#94A3B8]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Filename</th>
                    <th className="px-4 py-3 font-medium">DR Grade</th>
                    <th className="px-4 py-3 font-medium">Referable</th>
                    <th className="px-4 py-3 font-medium">Confidence</th>
                    <th className="px-4 py-3 font-medium">Time</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#233149]/60">
                  {entries.map((entry) => {
                    const meta = DR_GRADES.find((g) => g.grade === entry.grade)
                    const isSelected = selected?.prediction_id === entry.prediction_id
                    return (
                      <tr
                        key={entry.prediction_id}
                        className={`transition hover:bg-[#17243A]/60 ${
                          isSelected ? 'bg-[#17243A]' : ''
                        }`}
                      >
                        <td className="px-4 py-3 font-medium text-[#F8FAFC]">
                          <div>{entry.filename}</div>
                          {entry.quality_overridden && (
                            <span className="text-[10px] text-amber-300">Quality overridden</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                              meta?.badgeClass ?? 'border-[#233149] text-[#F8FAFC]'
                            }`}
                          >
                            {entry.grade} · {meta?.displayName ?? entry.grade_name}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge tone={entry.referable ? 'amber' : 'emerald'}>
                            {entry.referable ? 'Yes' : 'No'}
                          </StatusBadge>
                        </td>
                        <td className="px-4 py-3 text-[#F8FAFC]">
                          {entry.confidence !== null
                            ? `${(entry.confidence * 100).toFixed(2)}%`
                            : 'N/A'}
                          <div className="text-[10px] text-[#94A3B8]">
                            {entry.calibrated ? 'Calibrated' : 'Uncalibrated'}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[#94A3B8]">
                          {new Date(entry.timestamp).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelected(entry)}
                              aria-label={`Inspect ${entry.filename}`}
                              className="rounded-lg border border-[#233149] bg-[#0B1220] p-1.5 text-[#94A3B8] transition hover:border-[#22D3EE]/50 hover:text-[#22D3EE]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                removeEntry(entry.prediction_id)
                                if (selected?.prediction_id === entry.prediction_id) {
                                  setSelected(null)
                                }
                              }}
                              aria-label={`Delete ${entry.filename}`}
                              className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-1.5 text-rose-300 transition hover:bg-rose-500/20"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
            {!selected ? (
              <div className="flex h-full min-h-[220px] flex-col items-center justify-center text-center">
                <Eye className="h-6 w-6 text-[#94A3B8]" />
                <p className="mt-2 text-xs font-medium text-[#F8FAFC]">Select an Entry</p>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Click the view icon on any row to inspect its stored summary and class
                  probabilities.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2 border-b border-[#233149] pb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-[#F8FAFC]">{selected.filename}</h3>
                    <p className="text-[11px] text-[#94A3B8]">
                      {new Date(selected.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Close summary detail"
                    className="rounded-lg p-1 text-[#94A3B8] hover:bg-[#17243A] hover:text-[#F8FAFC]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">Predicted Grade</span>
                    <span className="font-semibold text-[#F8FAFC]">
                      Grade {selected.grade} ({selected.grade_name})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">Referable DR</span>
                    <span className="font-semibold text-[#F8FAFC]">
                      {selected.referable ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#94A3B8]">Confidence</span>
                    <span className="font-semibold text-[#22D3EE]">
                      {selected.confidence !== null
                        ? `${(selected.confidence * 100).toFixed(2)}% (${
                            selected.calibrated ? 'Calibrated' : 'Uncalibrated'
                          })`
                        : 'N/A'}
                    </span>
                  </div>
                </div>

                {selected.severity_description && (
                  <p className="rounded-xl border border-[#233149] bg-[#0B1220] p-3 text-xs text-[#94A3B8]">
                    {selected.severity_description}
                  </p>
                )}

                {selected.class_probs && selected.class_probs.length === 5 && (
                  <div className="space-y-2">
                    <div className="text-xs font-medium text-[#94A3B8]">Class Probabilities</div>
                    {DR_GRADES.map((meta, idx) => {
                      const pct = (selected.class_probs?.[idx] ?? 0) * 100
                      return (
                        <div key={meta.grade} className="space-y-1">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-[#F8FAFC]">{meta.shortName}</span>
                            <span className="text-[#94A3B8]">{pct.toFixed(2)}%</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-[#0B1220]">
                            <div
                              className="h-full rounded-full bg-[#22D3EE]"
                              style={{ width: `${Math.min(100, pct)}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
