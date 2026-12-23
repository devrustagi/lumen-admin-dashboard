import {
  BarChart3,
  LayoutDashboard,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShoppingBag,
  Users,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import mark from '../assets/mark.svg'
import { useStore } from '../context/StoreContext'
import { cx, initials } from '../lib/format'

const LINKS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ collapsed, mobileOpen, onToggle }) {
  const { settings } = useStore()
  const wide = mobileOpen || !collapsed

  return (
    <aside
      className={cx(
        'fixed inset-y-0 left-0 z-40 flex flex-col border-r transition-[width,transform] duration-200',
        mobileOpen ? 'w-[260px] translate-x-0' : 'w-[260px] -translate-x-full lg:translate-x-0',
        !mobileOpen && collapsed && 'lg:w-[84px]',
      )}
      style={{ background: 'var(--sidebar)', borderColor: 'rgba(255,255,255,0.06)', color: 'var(--sidebar-ink)' }}
    >
      <div className={cx('flex h-[4.5rem] items-center gap-3 px-4', !wide && 'lg:justify-center lg:px-0')}>
        <img src={mark} alt="" className="h-9 w-9 rounded-[10px]" />
        {wide ? (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-wide">Lumen</p>
            <p className="truncate text-xs" style={{ color: 'var(--sidebar-muted)' }}>
              {settings.storeName}
            </p>
          </div>
        ) : null}
      </div>

      <nav className="flex-1 space-y-1 px-3" aria-label="Primary">
        {LINKS.map((link) => {
          const Icon = link.icon
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              title={link.label}
              className={({ isActive }) =>
                cx(
                  'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition',
                  !wide && 'lg:justify-center lg:px-0',
                  isActive ? 'text-white' : 'hover:bg-white/5',
                )
              }
              style={({ isActive }) => ({
                background: isActive ? 'rgba(61, 190, 168, 0.16)' : undefined,
                color: isActive ? '#f4fffc' : 'var(--sidebar-muted)',
              })}
            >
              <Icon size={18} />
              {wide ? <span>{link.label}</span> : <span className="sr-only lg:not-sr-only lg:hidden">{link.label}</span>}
            </NavLink>
          )
        })}
      </nav>

      <div className="space-y-2 px-3 pb-4">
        <button
          type="button"
          onClick={onToggle}
          className="hidden w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm lg:flex"
          style={{ color: 'var(--sidebar-muted)' }}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          {wide ? <span>{collapsed ? 'Expand' : 'Collapse'}</span> : null}
        </button>
        <div className={cx('flex items-center gap-3 rounded-2xl px-2 py-2', !wide && 'lg:justify-center')}>
          <span
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-semibold"
            style={{ background: 'rgba(61,190,168,0.18)', color: '#d8fff6' }}
          >
            {initials(settings.adminName)}
          </span>
          {wide ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{settings.adminName}</p>
              <p className="truncate text-xs" style={{ color: 'var(--sidebar-muted)' }}>
                Operations
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </aside>
  )
}
