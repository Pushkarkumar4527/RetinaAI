import { BarChart3 } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { DR_GRADES } from '../../utils/constants'

interface ProbabilityChartProps {
  classProbs: number[] | null
  predictedGrade: number | null
  calibrated: boolean
}

interface ChartDatum {
  grade: number
  label: string
  fullName: string
  probabilityPct: number
  color: string
  isPredicted: boolean
}

export function ProbabilityChart({
  classProbs,
  predictedGrade,
  calibrated,
}: ProbabilityChartProps) {
  if (!classProbs || classProbs.length !== 5) {
    return null
  }

  const data: ChartDatum[] = DR_GRADES.map((meta, idx) => ({
    grade: meta.grade,
    label: meta.shortName,
    fullName: meta.displayName,
    probabilityPct: Number(((classProbs[idx] ?? 0) * 100).toFixed(2)),
    color: idx === predictedGrade ? '#22D3EE' : '#3B82F6',
    isPredicted: idx === predictedGrade,
  }))

  return (
    <div className="rounded-2xl border border-[#233149] bg-[#111B2D] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="h-5 w-5 text-[#22D3EE]" />
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">
              Class Probability Distribution
            </h3>
            <p className="text-xs text-[#94A3B8]">
              {calibrated
                ? 'Temperature-scaled probabilities across all five ICDR grades'
                : 'Raw softmax probabilities across all five ICDR grades (uncalibrated)'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
            <CartesianGrid stroke="#233149" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              stroke="#94A3B8"
              tick={{ fill: '#94A3B8', fontSize: 12 }}
              axisLine={{ stroke: '#233149' }}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              stroke="#94A3B8"
              tick={{ fill: '#94A3B8', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `${v}%`}
            />
            <Tooltip
              cursor={{ fill: '#17243A', opacity: 0.5 }}
              contentStyle={{
                backgroundColor: '#0B1220',
                borderColor: '#233149',
                borderRadius: '0.75rem',
                color: '#F8FAFC',
                fontSize: '12px',
              }}
              formatter={(value: number, _name, item) => [
                `${value.toFixed(2)}%`,
                (item?.payload as ChartDatum | undefined)?.fullName ?? 'Probability',
              ]}
            />
            <Bar dataKey="probabilityPct" radius={[8, 8, 0, 0]} maxBarSize={52}>
              {data.map((entry) => (
                <Cell
                  key={entry.grade}
                  fill={entry.color}
                  fillOpacity={entry.isPredicted ? 1 : 0.65}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
