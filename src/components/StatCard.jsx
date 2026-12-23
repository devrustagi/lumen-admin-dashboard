import { cx, formatDelta } from '../lib/format'

export default function StatCard({ label, value, delta, hint, icon: Icon }) {
  const rising = typeof delta === 'number' && delta > 0
  const falling = typeof delta === 'number' && delta < 0
  return (
    <article className="card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-[var(--muted)]">{label}</p>
        <span
          className="grid h-9 w-9 place-items-center rounded-xl"
          style={{ background: 'var(--accent-soft)', color: 'var(--accent-ink)' }}
        >
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-4 font-display text-[1.9rem] leading-none tracking-tight">{value}</p>
      <p className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span
          className={cx(
            'rounded-full px-2 py-0.5 font-semibold tabular-nums',
            rising && 'bg-[var(--good-soft)] text-[var(--good)]',
            falling && 'bg-[var(--bad-soft)] text-[var(--bad)]',
            !rising && !falling && 'bg-[var(--surface-2)] text-[var(--muted)]',
          )}
        >
          {formatDelta(delta)}
        </span>
        <span className="text-[var(--muted)]">{hint}</span>
      </p>
    </article>
  )
}
