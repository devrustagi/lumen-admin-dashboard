import { STATUS_LABEL } from '../data/constants'

const tones = {
  active: 'good',
  vip: 'warn',
  inactive: 'muted',
  healthy: 'good',
  low: 'warn',
  out: 'bad',
  archived: 'muted',
  pending: 'warn',
  processing: 'info',
  shipped: 'info',
  delivered: 'good',
  cancelled: 'bad',
}

const styles = {
  good: { background: 'var(--good-soft)', color: 'var(--good)' },
  warn: { background: 'var(--warn-soft)', color: 'var(--warn)' },
  bad: { background: 'var(--bad-soft)', color: 'var(--bad)' },
  info: { background: 'var(--info-soft)', color: 'var(--info)' },
  muted: { background: 'var(--surface-2)', color: 'var(--muted)' },
}

export default function StatusBadge({ status }) {
  const tone = tones[status] || 'muted'
  return (
    <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize" style={styles[tone]}>
      {STATUS_LABEL[status] || status}
    </span>
  )
}
