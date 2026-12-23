import { CHART_COLORS } from '../data/constants'

export default function MixList({ items, formatValue }) {
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1
  if (!items.length) {
    return <p className="text-sm text-[var(--muted)]">Nothing to chart in this range.</p>
  }
  return (
    <ul className="space-y-3.5">
      {items.map((item, index) => {
        const color = item.color || CHART_COLORS[index % CHART_COLORS.length]
        const width = `${Math.max(2, (item.value / total) * 100)}%`
        const pct = Math.round((item.value / total) * 100)
        return (
          <li key={item.name}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} />
                <span className="truncate capitalize">{item.name}</span>
              </span>
              <span className="shrink-0 tabular-nums text-[var(--muted)]">
                {formatValue ? formatValue(item.value) : item.value}
                <span className="ml-1">· {pct}%</span>
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full" style={{ background: 'var(--surface-2)' }}>
              <div className="h-full rounded-full" style={{ width, background: color }} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
