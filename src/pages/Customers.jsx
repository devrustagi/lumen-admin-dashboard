import { Download, Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import Field from '../components/Field'
import Modal from '../components/Modal'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import Segmented from '../components/Segmented'
import StatusBadge from '../components/StatusBadge'
import { CUSTOMER_STATUSES, REGIONS, STATUS_LABEL } from '../data/constants'
import { useStore } from '../context/StoreContext'
import { downloadCsv, formatMoney } from '../lib/format'
import { customerRollup } from '../lib/metrics'

const PAGE_SIZE = 8
const EMPTY = { id: null, name: '', email: '', location: '', region: 'West', status: 'active' }

export default function Customers() {
  const { customers, orders, settings, addCustomer, updateCustomer, deleteCustomer } = useStore()
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') || '')
  const [status, setStatus] = useState('all')
  const [sort, setSort] = useState({ key: 'spend', dir: 'desc' })
  const [page, setPage] = useState(1)
  const [form, setForm] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  useEffect(() => {
    setQuery(params.get('q') || '')
  }, [params])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = customerRollup(customers, orders).filter((customer) => {
      const matchesStatus = status === 'all' || customer.status === status
      const matchesQuery =
        !q ||
        customer.name.toLowerCase().includes(q) ||
        customer.email.toLowerCase().includes(q) ||
        customer.location.toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })
    list.sort((a, b) => {
      const left = a[sort.key]
      const right = b[sort.key]
      const base = typeof left === 'string' ? left.localeCompare(right || '') : (left || 0) - (right || 0)
      return sort.dir === 'asc' ? base : -base
    })
    return list
  }, [customers, orders, query, status, sort])

  useEffect(() => {
    setPage(1)
  }, [query, status, sort])

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const visible = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const currency = settings.currency

  const toggleSort = (key) => {
    setSort((current) => (current.key === key ? { key, dir: current.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'name' ? 'asc' : 'desc' }))
  }

  const submit = (event) => {
    event.preventDefault()
    const ok = form.id ? updateCustomer(form) : addCustomer(form)
    if (ok) setForm(null)
  }

  const exportRows = () => {
    downloadCsv('lumen-customers.csv', [
      ['Name', 'Email', 'Location', 'Region', 'Status', 'Orders', 'Spend', 'Joined'],
      ...rows.map((customer) => [
        customer.name,
        customer.email,
        customer.location,
        customer.region,
        customer.status,
        customer.orderCount,
        customer.spend,
        customer.joined,
      ]),
    ])
  }

  return (
    <div>
      <PageHeader
        eyebrow="Directory"
        title="Customers"
        description="People who buy from the studio. Spend and order counts come from fulfilled orders."
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={exportRows}>
              <Download size={16} />
              Export
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setForm(EMPTY)}>
              <Plus size={16} />
              Add customer
            </button>
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Segmented
          label="Customer status"
          value={status}
          onChange={setStatus}
          options={[{ value: 'all', label: 'All' }, ...CUSTOMER_STATUSES.map((value) => ({ value, label: STATUS_LABEL[value] }))]}
        />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search name, email, or city"
          className="field lg:max-w-xs"
          aria-label="Filter customers"
        />
      </div>

      <section className="card overflow-hidden">
        {visible.length ? (
          <>
            <div className="table-wrap hidden md:block">
              <table className="data-table">
                <thead>
                  <tr>
                    <th><Sort label="Customer" active={sort.key === 'name'} dir={sort.dir} onClick={() => toggleSort('name')} /></th>
                    <th>Region</th>
                    <th><Sort label="Orders" active={sort.key === 'orderCount'} dir={sort.dir} onClick={() => toggleSort('orderCount')} /></th>
                    <th><Sort label="Spend" active={sort.key === 'spend'} dir={sort.dir} onClick={() => toggleSort('spend')} /></th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {visible.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Avatar name={customer.name} />
                          <div>
                            <p className="font-medium">{customer.name}</p>
                            <p className="text-xs text-[var(--muted)]">{customer.email} · joined {customer.joined}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <p>{customer.region}</p>
                        <p className="text-xs text-[var(--muted)]">{customer.location}</p>
                      </td>
                      <td className="tabular-nums">{customer.orderCount}</td>
                      <td className="tabular-nums">{formatMoney(customer.spend, currency)}</td>
                      <td><StatusBadge status={customer.status} /></td>
                      <td>
                        <div className="flex justify-end gap-1">
                          <Link className="btn btn-ghost px-2 py-1 text-xs" to={`/orders?customer=${customer.id}`}>
                            Orders
                          </Link>
                          <button type="button" className="icon-btn" aria-label={`Edit ${customer.name}`} onClick={() => setForm(customer)}>
                            <Pencil size={16} />
                          </button>
                          <button type="button" className="icon-btn" aria-label={`Delete ${customer.name}`} onClick={() => setPendingDelete(customer)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="divide-y md:hidden" style={{ borderColor: 'var(--line)' }}>
              {visible.map((customer) => (
                <li key={customer.id} className="space-y-3 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={customer.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{customer.name}</p>
                      <p className="truncate text-xs text-[var(--muted)]">{customer.email}</p>
                    </div>
                    <StatusBadge status={customer.status} />
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[var(--muted)]">{customer.location}</span>
                    <span className="font-medium tabular-nums">{formatMoney(customer.spend, currency)}</span>
                  </div>
                  <div className="flex gap-2">
                    <Link className="btn btn-secondary flex-1" to={`/orders?customer=${customer.id}`}>Orders</Link>
                    <button type="button" className="btn btn-secondary" onClick={() => setForm(customer)}>Edit</button>
                  </div>
                </li>
              ))}
            </ul>
            <Pagination page={safePage} pageCount={pageCount} total={rows.length} onPage={setPage} />
          </>
        ) : (
          <EmptyState
            title="No customers match"
            body="Try another status or clear the search to see the full directory."
            action={
              <button type="button" className="btn btn-secondary" onClick={() => { setQuery(''); setStatus('all') }}>
                Reset filters
              </button>
            }
          />
        )}
      </section>

      <Modal
        open={Boolean(form)}
        title={form?.id ? 'Edit customer' : 'New customer'}
        subtitle="This record is stored in this browser."
        onClose={() => setForm(null)}
      >
        {form ? (
          <form className="space-y-4" onSubmit={submit}>
            <Field label="Name">
              <input className="field" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </Field>
            <Field label="Email">
              <input className="field" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
            </Field>
            <Field label="Location">
              <input className="field" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} placeholder="City, region" />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Region">
                <select className="field" value={form.region} onChange={(event) => setForm({ ...form, region: event.target.value })}>
                  {REGIONS.map((region) => (
                    <option key={region}>{region}</option>
                  ))}
                </select>
              </Field>
              <Field label="Status">
                <select className="field" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                  {CUSTOMER_STATUSES.map((value) => (
                    <option key={value} value={value}>{STATUS_LABEL[value]}</option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className="btn btn-secondary" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save customer</button>
            </div>
          </form>
        ) : null}
      </Modal>

      <Modal open={Boolean(pendingDelete)} title="Remove customer" onClose={() => setPendingDelete(null)}>
        <p className="text-sm text-[var(--muted)]">
          {pendingDelete ? `${pendingDelete.name} will be removed from this browser. Customers with orders stay on file.` : ''}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn btn-secondary" onClick={() => setPendingDelete(null)}>Keep</button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              deleteCustomer(pendingDelete.id)
              setPendingDelete(null)
            }}
          >
            Remove
          </button>
        </div>
      </Modal>
    </div>
  )
}

function Sort({ label, active, dir, onClick }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1">
      {label}
      <span aria-hidden="true">{active ? (dir === 'asc' ? '↑' : '↓') : '↕'}</span>
    </button>
  )
}
