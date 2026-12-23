import { cx } from '../lib/format'

export default function Segmented({ value, onChange, options, label }) {
  return (
    <div
      className="inline-flex max-w-full gap-1 overflow-x-auto rounded-2xl p-1"
      style={{ background: 'var(--surface-2)' }}
      role="group"
      aria-label={label}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cx(
              'whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-medium transition',
              active ? 'shadow-sm' : 'text-[var(--muted)] hover:text-[var(--ink)]',
            )}
            style={active ? { background: 'var(--surface)', color: 'var(--ink)' } : undefined}
            aria-pressed={active}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
