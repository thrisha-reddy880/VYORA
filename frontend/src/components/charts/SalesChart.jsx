import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatShortDate, formatWeekday } from '../../utils/date.js'
import { formatCompactCurrency, formatCurrency } from '../../utils/format.js'

const LABELS = { sales: 'Sales', expenses: 'Expenses' }

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const point = payload[0]?.payload

  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-label">
        {point ? `${formatWeekday(point.date)} · ${formatShortDate(point.date)}` : ''}
      </p>
      {payload.map((entry) => (
        <div className="chart-tooltip-row" key={entry.dataKey}>
          <span>{LABELS[entry.dataKey] ?? entry.dataKey}</span>
          <strong>{formatCurrency(entry.value)}</strong>
        </div>
      ))}
    </div>
  )
}

/** Weekly sales vs expenses. Data comes from `getWeeklySeries`. */
export default function SalesChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="vyora-sales-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="vyora-expenses-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b9b5d6" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#b9b5d6" stopOpacity={0.02} />
          </linearGradient>
        </defs>

        <CartesianGrid stroke="#f1eff9" strokeDasharray="4 4" vertical={false} />
        <XAxis
          dataKey="date"
          tickFormatter={formatWeekday}
          tickLine={false}
          axisLine={false}
          tick={{ fill: '#918ea6', fontSize: 12 }}
          dy={8}
        />
        <YAxis
          tickFormatter={formatCompactCurrency}
          tickLine={false}
          axisLine={false}
          width={56}
          tick={{ fill: '#918ea6', fontSize: 12 }}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#dcd2fd', strokeWidth: 1 }} />
        <Area
          type="monotone"
          dataKey="sales"
          name="Sales"
          stroke="#7c3aed"
          strokeWidth={2.5}
          fill="url(#vyora-sales-fill)"
          activeDot={{ r: 4, stroke: '#fff', strokeWidth: 2 }}
        />
        <Area
          type="monotone"
          dataKey="expenses"
          name="Expenses"
          stroke="#b9b5d6"
          strokeWidth={2}
          fill="url(#vyora-expenses-fill)"
          activeDot={{ r: 3.5, stroke: '#fff', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
