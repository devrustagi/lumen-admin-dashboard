import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { CHART_COLORS } from '../../data/constants'
import { formatMoney } from '../../lib/format'
import ChartTooltip from './ChartTooltip'

export default function DonutChart({ data, currency }) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  return (
    <div className="relative h-56">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={62} outerRadius={84} paddingAngle={3} stroke="var(--surface)">
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip currency={currency} />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="text-center">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">Total</p>
          <p className="mt-1 font-display text-xl tracking-tight">{formatMoney(total, currency)}</p>
        </div>
      </div>
    </div>
  )
}
