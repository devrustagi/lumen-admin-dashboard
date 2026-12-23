import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, pageCount, total, onPage }) {
  if (pageCount <= 1) return null
  return (
    <div className="flex items-center justify-between gap-3 border-t px-4 py-3 text-sm" style={{ borderColor: 'var(--line)' }}>
      <p className="text-[var(--muted)]">
        Page {page} of {pageCount}
        <span className="hidden sm:inline"> · {total} records</span>
      </p>
      <div className="flex items-center gap-1">
        <button type="button" className="icon-btn" onClick={() => onPage(page - 1)} disabled={page === 1} aria-label="Previous page">
          <ChevronLeft size={18} />
        </button>
        <button type="button" className="icon-btn" onClick={() => onPage(page + 1)} disabled={page === pageCount} aria-label="Next page">
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}
