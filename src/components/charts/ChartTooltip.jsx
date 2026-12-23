import { formatMoney, formatNumber } from '../../lib/format'

const MONEY_KEYS = new Set(['revenue', 'aov', 'value'])

export default function ChartTooltip({ active, payload, label, currency = 'USD' }) {
  if (!active || !payload?.length) return null
  const title = label || payload[0]?.name
  return (
    <div
      className="rounded-xl border px-3 py-2 text-xs shadow-xl"
      style={{ background: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--ink)' }}
    >
      {title ? <p className="mb-1 font-medium capitalize">{title}</p> : null}
      {payload.map((entry) => (
        <p key={entry.dataKey || entry.name} style={{ color: 'var(--muted)' }}>
          <span className="capitalize">{entry.name}</span>:{' '}
          <span className="font-medium tabular-nums" style={{ color: 'var(--ink)' }}>
            {MONEY_KEYS.has(entry.dataKey) || MONEY_KEYS.has(entry.name)
              ? formatMoney(entry.value, currency)
              : formatNumber(entry.value)}
          </span>
        </p>
      ))}
    </div>
  )
}
