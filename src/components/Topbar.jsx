import { Bell, Menu, Moon, Search, Sun } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { cx } from '../lib/format'

function useClock(timeZone) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000)
    return () => window.clearInterval(id)
  }, [])
  try {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone,
    }).format(now)
  } catch {
    return now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  }
}

export default function Topbar({ onMenu }) {
  const { customers, orders, products, settings, updateSettings } = useStore()
  const navigate = useNavigate()
  const clock = useClock(settings.timezone)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const searchRef = useRef(null)
  const bellRef = useRef(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const people = customers
      .filter((customer) => `${customer.name} ${customer.email}`.toLowerCase().includes(q))
      .slice(0, 3)
      .map((customer) => ({
        key: customer.id,
        type: 'Customer',
        label: customer.name,
        hint: customer.email,
        to: `/customers?q=${encodeURIComponent(customer.name)}`,
      }))
    const sales = orders
      .filter((order) => order.id.toLowerCase().includes(q))
      .slice(0, 3)
      .map((order) => ({
        key: order.id,
        type: 'Order',
        label: order.id,
        hint: order.date,
        to: `/orders?q=${encodeURIComponent(order.id)}`,
      }))
    const catalog = products
      .filter((product) => `${product.name} ${product.sku}`.toLowerCase().includes(q))
      .slice(0, 3)
      .map((product) => ({
        key: product.id,
        type: 'Product',
        label: product.name,
        hint: product.sku,
        to: `/products?q=${encodeURIComponent(product.name)}`,
      }))
    return [...people, ...sales, ...catalog]
  }, [query, customers, orders, products])

  const lowStock = products.filter((product) => !product.archived && product.stock <= settings.lowStockThreshold)
  const attention = orders.filter((order) => order.status === 'pending' || order.status === 'processing')
  const notices = []
  if (settings.notifications.orders) {
    attention.slice(0, 4).forEach((order) => {
      notices.push({
        id: order.id,
        title: `${order.id} is ${order.status}`,
        body: 'Open the order to move it forward.',
        to: `/orders?q=${encodeURIComponent(order.id)}`,
      })
    })
  }
  if (settings.notifications.lowStock) {
    lowStock.slice(0, 4).forEach((product) => {
      notices.push({
        id: product.id,
        title: product.stock <= 0 ? `${product.name} is out of stock` : `${product.name} is low`,
        body: `${product.stock} on hand · ${product.sku}`,
        to: '/products',
      })
    })
  }
  if (settings.notifications.weekly) {
    notices.push({
      id: 'weekly',
      title: 'Weekly digest is on',
      body: 'A Monday summary stays in this demo inbox.',
      to: '/settings',
    })
  }
  const badge = notices.length

  useEffect(() => {
    const onPointer = (event) => {
      if (!searchRef.current?.contains(event.target)) setSearchOpen(false)
      if (!bellRef.current?.contains(event.target)) setBellOpen(false)
    }
    window.addEventListener('pointerdown', onPointer)
    return () => window.removeEventListener('pointerdown', onPointer)
  }, [])

  const go = (to) => {
    setQuery('')
    setSearchOpen(false)
    setBellOpen(false)
    navigate(to)
  }

  return (
    <header
      className="sticky top-0 z-20 flex items-center gap-3 border-b px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8"
      style={{ borderColor: 'var(--line)', background: 'color-mix(in srgb, var(--bg) 84%, transparent)' }}
    >
      <button type="button" className="icon-btn lg:hidden" onClick={onMenu} aria-label="Open menu">
        <Menu size={18} />
      </button>

      <div ref={searchRef} className="relative min-w-0 flex-1">
        <label className="relative block max-w-xl">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
          <input
            id="global-search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setSearchOpen(true)
            }}
            onFocus={() => setSearchOpen(true)}
            placeholder="Search customers, orders, products"
            className="field pl-9 pr-12"
            aria-label="Search the dashboard"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border px-1.5 py-0.5 text-[10px] text-[var(--muted)] sm:inline" style={{ borderColor: 'var(--line)' }}>
            /
          </kbd>
        </label>
        {searchOpen && query.trim() ? (
          <div className="card absolute left-0 right-0 top-[calc(100%+0.4rem)] z-30 max-w-xl overflow-hidden">
            {results.length ? (
              <ul>
                {results.map((result) => (
                  <li key={result.key}>
                    <button
                      type="button"
                      onClick={() => go(result.to)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[var(--surface-2)]"
                    >
                      <span>
                        <span className="block text-sm font-medium">{result.label}</span>
                        <span className="block text-xs text-[var(--muted)]">{result.hint}</span>
                      </span>
                      <span className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                        {result.type}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-5 text-sm text-[var(--muted)]">No matches for “{query.trim()}”.</p>
            )}
          </div>
        ) : null}
      </div>

      <p className="hidden text-sm tabular-nums text-[var(--muted)] xl:block">{clock}</p>

      <div ref={bellRef} className="relative">
        <button type="button" className="icon-btn relative" aria-label="Notifications" onClick={() => setBellOpen((open) => !open)}>
          <Bell size={18} />
          {badge ? (
            <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#a33b32] px-1 text-[10px] font-semibold text-white">
              {badge > 9 ? '9+' : badge}
            </span>
          ) : null}
        </button>
        {bellOpen ? (
          <div className="card absolute right-0 top-[calc(100%+0.45rem)] z-30 w-[min(22rem,calc(100vw-2rem))] overflow-hidden">
            <div className="border-b px-4 py-3" style={{ borderColor: 'var(--line)' }}>
              <p className="text-sm font-semibold">Inbox</p>
              <p className="text-xs text-[var(--muted)]">Orders in motion and stock to watch.</p>
            </div>
            {notices.length ? (
              <ul className="max-h-80 overflow-y-auto">
                {notices.map((notice) => (
                  <li key={notice.id}>
                    <button type="button" onClick={() => go(notice.to)} className="block w-full px-4 py-3 text-left hover:bg-[var(--surface-2)]">
                      <span className="block text-sm font-medium capitalize">{notice.title}</span>
                      <span className="mt-0.5 block text-xs text-[var(--muted)]">{notice.body}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-6 text-sm text-[var(--muted)]">Inbox is clear.</p>
            )}
          </div>
        ) : null}
      </div>

      <button
        type="button"
        className={cx('icon-btn')}
        aria-label={settings.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        onClick={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
      >
        {settings.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </header>
  )
}
