export default function EmptyState({ title, body, action }) {
  return (
    <div className="px-6 py-14 text-center">
      <p className="font-display text-2xl tracking-tight">{title}</p>
      {body ? <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--muted)]">{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
