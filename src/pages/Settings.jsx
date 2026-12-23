import { Download, Moon, RotateCcw, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import Field from '../components/Field'
import Modal from '../components/Modal'
import { CURRENCIES, TIMEZONES } from '../data/constants'
import { useStore } from '../context/StoreContext'
import { cx, downloadText } from '../lib/format'

export default function Settings() {
  const { settings, updateSettings, resetData, customers, orders, products, toast } = useStore()
  const [form, setForm] = useState(() => profileFrom(settings))
  const [confirmReset, setConfirmReset] = useState(false)
  const profileKey = [
    settings.storeName,
    settings.adminName,
    settings.supportEmail,
    settings.currency,
    settings.timezone,
    settings.lowStockThreshold,
  ].join('|')

  useEffect(() => {
    setForm(profileFrom(settings))
  }, [profileKey])

  const save = (event) => {
    event.preventDefault()
    const ok = updateSettings({
      ...form,
      lowStockThreshold: Number(form.lowStockThreshold),
    })
    if (ok) toast('Settings saved')
  }

  const backup = () => {
    downloadText(
      'lumen-backup.json',
      JSON.stringify({ customers, orders, products, settings }, null, 2),
      'application/json',
    )
    toast('Backup downloaded')
  }

  return (
    <div>
      <PageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Store profile, display preferences, and the demo data living in this browser."
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
        <form className="card space-y-5 p-5 sm:p-6" onSubmit={save}>
          <div>
            <h2 className="text-base font-semibold">Profile</h2>
            <p className="text-sm text-[var(--muted)]">Shown in the sidebar and across the dashboard.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Store name">
              <input className="field" value={form.storeName} onChange={(event) => setForm({ ...form, storeName: event.target.value })} />
            </Field>
            <Field label="Admin name">
              <input className="field" value={form.adminName} onChange={(event) => setForm({ ...form, adminName: event.target.value })} />
            </Field>
          </div>
          <Field label="Support email">
            <input className="field" type="email" value={form.supportEmail} onChange={(event) => setForm({ ...form, supportEmail: event.target.value })} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Currency format" hint="Formats amounts with this symbol. Sample values stay as entered.">
              <select className="field" value={form.currency} onChange={(event) => setForm({ ...form, currency: event.target.value })}>
                {CURRENCIES.map((currency) => (
                  <option key={currency.id} value={currency.id}>{currency.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Timezone" hint="Used for the clock in the top bar.">
              <select className="field" value={form.timezone} onChange={(event) => setForm({ ...form, timezone: event.target.value })}>
                {TIMEZONES.map((zone) => (
                  <option key={zone.id} value={zone.id}>{zone.label}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Low-stock threshold" hint="Products at or below this count show up in the inbox.">
            <input
              className="field max-w-[140px]"
              type="number"
              min="0"
              max="200"
              value={form.lowStockThreshold}
              onChange={(event) => setForm({ ...form, lowStockThreshold: event.target.value })}
            />
          </Field>
          <div className="flex justify-end">
            <button type="submit" className="btn btn-primary">Save changes</button>
          </div>
        </form>

        <div className="space-y-4">
          <section className="card p-5">
            <h2 className="text-base font-semibold">Appearance</h2>
            <p className="mb-4 text-sm text-[var(--muted)]">Theme is saved with the rest of the workspace.</p>
            <div className="grid grid-cols-2 gap-3">
              <ThemeChoice
                active={settings.theme !== 'dark'}
                label="Light"
                icon={Sun}
                onClick={() => updateSettings({ theme: 'light' })}
              />
              <ThemeChoice
                active={settings.theme === 'dark'}
                label="Dark"
                icon={Moon}
                onClick={() => updateSettings({ theme: 'dark' })}
              />
            </div>
          </section>

          <section className="card divide-y px-5" style={{ borderColor: 'var(--line)' }}>
            <div className="py-4">
              <h2 className="text-base font-semibold">Alerts</h2>
            </div>
            <Toggle
              on={settings.notifications.orders}
              label="Open orders"
              description="Pending and processing orders appear in the inbox."
              onClick={() => updateSettings({ notifications: { orders: !settings.notifications.orders } })}
            />
            <Toggle
              on={settings.notifications.lowStock}
              label="Low stock"
              description="Catalog items under the threshold stay visible."
              onClick={() => updateSettings({ notifications: { lowStock: !settings.notifications.lowStock } })}
            />
            <Toggle
              on={settings.notifications.weekly}
              label="Weekly digest"
              description="Keeps a Monday note in the demo inbox."
              onClick={() => updateSettings({ notifications: { weekly: !settings.notifications.weekly } })}
            />
          </section>

          <section className="card p-5">
            <h2 className="text-base font-semibold">Demo data</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {customers.length} customers, {orders.length} orders, and {products.length} products are stored locally in this browser.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className="btn btn-secondary" onClick={backup}>
                <Download size={16} />
                Download backup
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmReset(true)}>
                <RotateCcw size={16} />
                Restore sample data
              </button>
            </div>
          </section>
        </div>
      </div>

      <Modal open={confirmReset} title="Restore sample data" onClose={() => setConfirmReset(false)}>
        <p className="text-sm text-[var(--muted)]">
          This replaces customers, orders, products, and settings in this browser with the original demo set.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn btn-secondary" onClick={() => setConfirmReset(false)}>Cancel</button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              resetData()
              setConfirmReset(false)
            }}
          >
            Restore
          </button>
        </div>
      </Modal>
    </div>
  )
}

function profileFrom(settings) {
  return {
    storeName: settings.storeName,
    adminName: settings.adminName,
    supportEmail: settings.supportEmail,
    currency: settings.currency,
    timezone: settings.timezone,
    lowStockThreshold: settings.lowStockThreshold,
  }
}

function ThemeChoice({ active, label, icon: Icon, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx('rounded-2xl border px-3 py-4 text-sm font-medium', active && 'ring-2 ring-[var(--accent)]')}
      style={{ borderColor: 'var(--line)', background: active ? 'var(--accent-soft)' : 'transparent' }}
      aria-pressed={active}
    >
      <Icon size={16} className="mx-auto mb-2" />
      {label}
    </button>
  )
}

function Toggle({ on, label, description, onClick }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center justify-between gap-4 py-3 text-left">
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-[var(--muted)]">{description}</span>
      </span>
      <span className={cx('relative h-6 w-11 shrink-0 rounded-full transition', on ? 'bg-[#0f7668]' : '')} style={on ? undefined : { background: 'var(--line)' }} aria-hidden="true">
        <span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition', on ? 'left-5' : 'left-0.5')} />
      </span>
    </button>
  )
}
