import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import { useStore } from '../context/StoreContext'
import { cx } from '../lib/format'

const COLLAPSE_KEY = 'lumen-sidebar-collapsed'

export default function DashboardLayout() {
  const { toasts, dismissToast } = useStore()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1')
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0')
  }, [collapsed])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onKey = (event) => {
      const tag = document.activeElement?.tagName
      if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) {
        event.preventDefault()
        document.getElementById('global-search')?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="min-h-screen">
      <Sidebar collapsed={collapsed} mobileOpen={mobileOpen} onToggle={() => setCollapsed((value) => !value)} />
      {mobileOpen ? (
        <button type="button" className="fixed inset-0 z-30 bg-[#141210]/50 lg:hidden" aria-label="Close menu" onClick={() => setMobileOpen(false)} />
      ) : null}
      <div className={cx('min-h-screen transition-[padding] duration-200', collapsed ? 'lg:pl-[84px]' : 'lg:pl-[260px]')}>
        <Topbar onMenu={() => setMobileOpen(true)} />
        <main className="px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <div key={location.pathname} className="page-enter mx-auto max-w-[1400px]">
            <Outlet />
          </div>
        </main>
      </div>
      <div className="pointer-events-none fixed bottom-4 right-4 z-[70] flex w-[min(100%-2rem,22rem)] flex-col gap-2">
        {toasts.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => dismissToast(item.id)}
            className="card pointer-events-auto flex items-start gap-3 px-4 py-3 text-left text-sm"
          >
            <span
              className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
              style={{ background: item.tone === 'warn' ? 'var(--warn)' : 'var(--accent)' }}
            />
            <span>{item.message}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
