export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[var(--accent-ink)]">{eyebrow}</p>
        ) : null}
        <h1 className="mt-1 font-display text-[2rem] leading-none tracking-tight sm:text-4xl">{title}</h1>
        {description ? <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}
