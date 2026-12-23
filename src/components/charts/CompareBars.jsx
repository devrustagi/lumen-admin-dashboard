import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatCompact } from '../../lib/format'
import ChartTooltip from './ChartTooltip'

export default function CompareBars({
  data,
  dataKey = 'value',
  name = 'Value',
  categoryKey = 'name',
  direction = 'column',
  currency = 'USD',
  color = 'var(--chart-1)',
  height = 260,
}) {
  const rows = direction === 'row'
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout={rows ? 'vertical' : 'horizontal'}
          margin={{ top: 8, right: 8, left: rows ? 8 : 0, bottom: 0 }}
        >
          {rows ? <XAxis type="number" hide /> : null}
          {rows ? (
            <YAxis
              type="category"
              dataKey={categoryKey}
              width={112}
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 12 }}
            />
          ) : (
            <XAxis dataKey={categoryKey} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
          )}
          {rows ? null : (
            <YAxis
              tickLine={false}
              axisLine={false}
              width={44}
              tick={{ fill: 'var(--muted)', fontSize: 12 }}
              tickFormatter={dataKey === 'orders' ? undefined : formatCompact}
            />
          )}
          {rows ? null : <CartesianGrid stroke="var(--line)" vertical={false} />}
          <Tooltip cursor={{ fill: 'color-mix(in srgb, var(--accent) 10%, transparent)' }} content={<ChartTooltip currency={currency} />} />
          <Bar dataKey={dataKey} name={name} fill={color} radius={rows ? [0, 8, 8, 0] : [8, 8, 0, 0]} maxBarSize={26} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
