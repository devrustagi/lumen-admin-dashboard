import { Download, Plus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import Field from '../components/Field'
import Modal from '../components/Modal'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import Segmented from '../components/Segmented'
import SlideOver from '../components/SlideOver'
import StatusBadge from '../components/StatusBadge'
import { CHANNELS, ORDER_STATUSES, STATUS_LABEL } from '../data/constants'
import { useStore } from '../context/StoreContext'
import { downloadCsv, formatDate, formatMoney, formatWhen } from '../lib/format'

const PAGE_SIZE = 8

export default function Orders() {
  const { orders, customers, products, settings, addOrder, updateOrderStatus, deleteOrder } = useStore()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') || '')
  const [status, setStatus] = useState('all')
  const [channel, setChannel] = useState('all')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState(null)
  const [creating, setCreating] = useState(false)
  const [pendingDelete, setPendingDelete] = useState(null)
  const customerId = params.get('customer') || ''
  const productId = params.get('product') || ''

  useEffect(() => {
    setQuery(params.get('q') || '')
  }, [params])

  const names = useMemo(() => new Map(customers.map((customer) => [customer.id, customer])), [customers])
  const currency = settings.currency

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...orders]
      .filter((order) => {
        const customer = names.get(order.customerId)
        const matchesQuery =
          !q ||
          order.id.toLowerCase().includes(q) ||
          customer?.name.toLowerCase().includes(q) ||
          customer?.email.toLowerCase().includes(q)
        const matchesStatus = status === 'all' || order.status === status
        const matchesChannel = channel === 'all' || order.channel === channel
        const matchesCustomer = !customerId || order.customerId === customerId
        const matchesProduct = !productId || order.items.some((item) => item.productId === productId)
        return matchesQuery && matchesStatus && matchesChannel && matchesCustomer && matchesProduct
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
  }, [orders, names, query, status, channel, customerId, productId])

  useEffect(() => {
    setPage(1)
  }, [query, status, channel, customerId, productId])

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const visible = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const selected = orders.find((order) => order.id === selectedId) || null
  const counts = ORDER_STATUSES.map((value) => ({
    value,
    label: `${STATUS_LABEL[value]} ${orders.filter((order) => order.status === value).length}`,
  }))

  const clearPinned = () => {
    const next = new URLSearchParams(params)
    next.delete('customer')
    next.delete('product')
    setParams(next)
  }

  const exportRows = () => {
    downloadCsv('lumen-orders.csv', [
      ['Order', 'Date', 'Customer', 'Channel', 'Status', 'Total'],
      ...rows.map((order) => [
        order.id,
        order.date,
        names.get(order.customerId)?.name || '',
        order.channel,
        order.status,
        order.total,
      ]),
    ])
  }

  return (
    <div>
      <PageHeader
        eyebrow="Fulfillment"
        title="Orders"
        description="Track every sale, move it through fulfillment, and keep stock in step with cancellations."
        actions={
          <>
            <button type="button" className="btn btn-secondary" onClick={exportRows}>
              <Download size={16} />
              Export
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
              <Plus size={16} />
              New order
            </button>
          </>
        }
      />

      <div className="mb-4 flex flex-col gap-3">
        <Segmented label="Order status" value={status} onChange={setStatus} options={[{ value: 'all', label: `All ${orders.length}` }, ...counts]} />
        <div className="flex flex-col gap-3 sm:flex-row">
          <select className="field sm:max-w-[180px]" value={channel} onChange={(event) => setChannel(event.target.value)} aria-label="Channel">
            <option value="all">All channels</option>
            {CHANNELS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <input
            className="field sm:max-w-xs"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search order or customer"
            aria-label="Filter orders"
          />
        </div>
        {customerId || productId ? (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {customerId ? <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[var(--accent-ink)]">Customer filter on</span> : null}
            {productId ? <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[var(--accent-ink)]">Product filter on</span> : null}
            <button type="button" className="btn btn-ghost px-2 py-1" onClick={clearPinned}>Clear</button>
          </div>
        ) : null}
      </div>

      <section className="card overflow-hidden">
        {visible.length ? (
          <>
            <div className="table-wrap hidden md:block">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Channel</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((order) => {
                    const customer = names.get(order.customerId)
                    return (
                      <tr key={order.id} className="cursor-pointer" onClick={() => setSelectedId(order.id)}>
                        <td>
                          <p className="font-medium">{order.id}</p>
                          <p className="text-xs text-[var(--muted)]">{formatDate(order.date)}</p>
                        </td>
                        <td>
                          <p>{customer?.name || 'Unknown customer'}</p>
                          <p className="text-xs text-[var(--muted)]">{customer?.email}</p>
                        </td>
                        <td>{order.channel}</td>
                        <td className="tabular-nums">{formatMoney(order.total, currency)}</td>
                        <td><StatusBadge status={order.status} /></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <ul className="md:hidden">
              {visible.map((order) => (
                <li key={order.id} className="border-t" style={{ borderColor: 'var(--line)' }}>
                  <button type="button" className="block w-full px-4 py-4 text-left" onClick={() => setSelectedId(order.id)}>
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-medium">{order.id}</span>
                      <StatusBadge status={order.status} />
                    </span>
                    <span className="mt-1 block text-sm text-[var(--muted)]">{names.get(order.customerId)?.name}</span>
                    <span className="mt-2 flex justify-between text-sm">
                      <span>{formatDate(order.date)}</span>
                      <span className="font-medium tabular-nums">{formatMoney(order.total, currency)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <Pagination page={safePage} pageCount={pageCount} total={rows.length} onPage={setPage} />
          </>
        ) : (
          <EmptyState title="No orders in this view" body="Adjust the status, channel, or search to widen the list." />
        )}
      </section>

      <SlideOver
        open={Boolean(selected)}
        title={selected?.id || 'Order'}
        subtitle={selected ? formatDate(selected.date) : ''}
        onClose={() => setSelectedId(null)}
      >
        {selected ? (
          <OrderDetail
            order={selected}
            customer={names.get(selected.customerId)}
            currency={currency}
            onStatus={(next) => updateOrderStatus(selected.id, next)}
            onDelete={() => setPendingDelete(selected)}
          />
        ) : null}
      </SlideOver>

      <OrderComposer
        open={creating}
        customers={customers}
        products={products}
        currency={currency}
        onClose={() => setCreating(false)}
        onCreate={(draft) => {
          const ok = addOrder(draft)
          if (ok) setCreating(false)
        }}
      />

      <Modal open={Boolean(pendingDelete)} title="Remove order" onClose={() => setPendingDelete(null)}>
        <p className="text-sm text-[var(--muted)]">
          {pendingDelete ? `${pendingDelete.id} will be deleted and its units returned to stock unless it was already cancelled.` : ''}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn btn-secondary" onClick={() => setPendingDelete(null)}>Keep</button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              deleteOrder(pendingDelete.id)
              setPendingDelete(null)
              setSelectedId(null)
            }}
          >
            Remove order
          </button>
        </div>
      </Modal>
    </div>
  )
}

function OrderDetail({ order, customer, currency, onStatus, onDelete }) {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium">{customer?.name || 'Unknown customer'}</p>
          <p className="text-sm text-[var(--muted)]">{customer?.email}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">{order.channel}</p>
        </div>
        <p className="font-display text-2xl tabular-nums">{formatMoney(order.total, currency)}</p>
      </div>

      <Field label="Status">
        <select className="field" value={order.status} onChange={(event) => onStatus(event.target.value)}>
          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>{STATUS_LABEL[status]}</option>
          ))}
        </select>
      </Field>

      <div>
        <h3 className="mb-2 text-sm font-semibold">Items</h3>
        <ul className="divide-y rounded-2xl border" style={{ borderColor: 'var(--line)' }}>
          {order.items.map((item) => (
            <li key={item.productId} className="flex items-center justify-between gap-3 px-3 py-3 text-sm">
              <span>
                <span className="block font-medium">{item.name}</span>
                <span className="text-xs text-[var(--muted)]">Qty {item.qty}</span>
              </span>
              <span className="tabular-nums">{formatMoney(item.qty * item.price, currency)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold">History</h3>
        <ol className="space-y-3">
          {(order.history || []).map((entry, index) => (
            <li key={`${entry.at}-${index}`} className="flex items-center justify-between gap-3 text-sm">
              <StatusBadge status={entry.status} />
              <span className="text-xs text-[var(--muted)]">{formatWhen(entry.at)}</span>
            </li>
          ))}
        </ol>
      </div>

      <button type="button" className="btn btn-secondary text-[var(--bad)]" onClick={onDelete}>
        <Trash2 size={16} />
        Remove order
      </button>
    </div>
  )
}

function OrderComposer({ open, customers, products, currency, onClose, onCreate }) {
  const available = products.filter((product) => !product.archived && product.stock > 0)
  const [draft, setDraft] = useState(null)

  useEffect(() => {
    if (!open) return
    setDraft({
      customerId: customers[0]?.id || '',
      channel: 'Online',
      items: [{ productId: available[0]?.id || '', qty: 1 }],
    })
  }, [open, customers, products])

  if (!draft) {
    return <Modal open={open} title="New order" onClose={onClose}><p /></Modal>
  }

  const total = draft.items.reduce((sum, line) => {
    const product = products.find((item) => item.id === line.productId)
    return sum + (product ? product.price * Number(line.qty || 0) : 0)
  }, 0)

  const updateLine = (index, patch) => {
    setDraft({
      ...draft,
      items: draft.items.map((line, lineIndex) => (lineIndex === index ? { ...line, ...patch } : line)),
    })
  }

  return (
    <Modal open={open} title="New order" subtitle="Stock is reserved as soon as the order is created." onClose={onClose} wide>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          onCreate(draft)
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Customer">
            <select className="field" value={draft.customerId} onChange={(event) => setDraft({ ...draft, customerId: event.target.value })}>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Channel">
            <select className="field" value={draft.channel} onChange={(event) => setDraft({ ...draft, channel: event.target.value })}>
              {CHANNELS.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="space-y-3">
          {draft.items.map((line, index) => (
            <div key={`${line.productId}-${index}`} className="grid gap-3 sm:grid-cols-[1fr_110px_auto]">
              <Field label={index === 0 ? 'Product' : 'Another product'}>
                <select className="field" value={line.productId} onChange={(event) => updateLine(index, { productId: event.target.value })}>
                  {available.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} · {product.stock} in stock
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Qty">
                <input
                  className="field"
                  type="number"
                  min="1"
                  max="20"
                  value={line.qty}
                  onChange={(event) => updateLine(index, { qty: Number(event.target.value) })}
                />
              </Field>
              <div className="flex items-end">
                <button
                  type="button"
                  className="icon-btn mb-0.5"
                  aria-label="Remove line"
                  disabled={draft.items.length === 1}
                  onClick={() => setDraft({ ...draft, items: draft.items.filter((_, lineIndex) => lineIndex !== index) })}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-ghost px-0"
          onClick={() => setDraft({ ...draft, items: [...draft.items, { productId: available[0]?.id || '', qty: 1 }] })}
        >
          <Plus size={16} />
          Add line
        </button>

        <div className="flex items-center justify-between gap-3 border-t pt-4" style={{ borderColor: 'var(--line)' }}>
          <p className="text-sm text-[var(--muted)]">
            Total <span className="ml-2 font-medium text-[var(--ink)]">{formatMoney(total, currency)}</span>
          </p>
          <div className="flex gap-2">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={!available.length}>Create order</button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
