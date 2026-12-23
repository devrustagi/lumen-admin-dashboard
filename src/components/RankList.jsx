import { formatMoney, formatNumber } from '../lib/format'

export default function RankList({ items, currency }) {
  const max = Math.max(...items.map((item) => item.revenue), 1)
  if (!items.length) return <p className="text-sm text-[var(--muted)]">No product sales in this range.</p>
  return (
    <ol className="space-y-4">
      {items.map((item, index) => (
        <li key={item.id}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <p className="min-w-0 truncate text-sm">
              <span className="mr-2 tabular-nums text-[var(--muted)]">{index + 1}</span>
              {item.name}
            </p>
            <p className="shrink-0 text-sm font-medium tabular-nums">{formatMoney(item.revenue, currency)}</p>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full" style={{ background: 'var(--surface-2)' }}>
            <div
              className="h-full rounded-full"
              style={{ width: `${(item.revenue / max) * 100}%`, background: 'var(--chart-1)' }}
            />
          </div>
          <p className="mt-1 text-xs text-[var(--muted)]">{formatNumber(item.units)} units</p>
        </li>
      ))}
    </ol>
  )
}
