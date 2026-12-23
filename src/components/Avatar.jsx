import { initials } from '../lib/format'

export default function Avatar({ name, size = 36 }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full text-[0.72rem] font-semibold"
      style={{
        width: size,
        height: size,
        background: 'var(--accent-soft)',
        color: 'var(--accent-ink)',
      }}
      aria-hidden="true"
    >
      {initials(name) || '•'}
    </span>
  )
}
