import { LayoutGrid, List, Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import EmptyState from '../components/EmptyState'
import Field from '../components/Field'
import Modal from '../components/Modal'
import PageHeader from '../components/PageHeader'
import Pagination from '../components/Pagination'
import Segmented from '../components/Segmented'
import StatusBadge from '../components/StatusBadge'
import { CATEGORIES } from '../data/constants'
import { useStore } from '../context/StoreContext'
import { cx, formatMoney, formatNumber, stockState } from '../lib/format'
import { productRollup } from '../lib/metrics'

const PAGE_SIZE = 8
const EMPTY = { id: null, name: '', sku: '', category: 'Apparel', price: '', stock: '', archived: false }
const WASHES = {
  Apparel: 'linear-gradient(145deg, #d5efe7, #f7f1e6)',
  Home: 'linear-gradient(145deg, #f3e2c2, #f8f3ea)',
  Accessories: 'linear-gradient(145deg, #d7e3f3, #f6f1e8)',
  Footwear: 'linear-gradient(145deg, #f0d4d0, #f7f1e8)',
}

export default function Products() {
  const { products, orders, settings, addProduct, updateProduct, deleteProduct } = useStore()
  const [params] = useSearchParams()
  const [query, setQuery] = useState(params.get('q') || '')
  const [filter, setFilter] = useState('all')
  const [category, setCategory] = useState('all')
  const [view, setView] = useState('grid')
  const [page, setPage] = useState(1)
  const [form, setForm] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)

  useEffect(() => {
    setQuery(params.get('q') || '')
  }, [params])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return productRollup(products, orders)
      .filter((product) => {
        const state = stockState(product, settings.lowStockThreshold)
        const matchesFilter = filter === 'all' || state === filter
        const matchesCategory = category === 'all' || product.category === category
        const matchesQuery = !q || `${product.name} ${product.sku}`.toLowerCase().includes(q)
        return matchesFilter && matchesCategory && matchesQuery
      })
      .sort((a, b) => b.sold - a.sold || a.name.localeCompare(b.name))
  }, [products, orders, query, filter, category, settings.lowStockThreshold])

  useEffect(() => {
    setPage(1)
  }, [query, filter, category])

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const visible = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const currency = settings.currency

  const submit = (event) => {
    event.preventDefault()
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock) }
    const ok = form.id ? updateProduct(payload) : addProduct(payload)
    if (ok) setForm(null)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Catalog"
        title="Products"
        description={`Low stock starts at ${settings.lowStockThreshold} units. Archived pieces stay out of new orders.`}
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setForm(EMPTY)}>
            <Plus size={16} />
            Add product
          </button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Segmented
          label="Stock filter"
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All' },
            { value: 'healthy', label: 'In stock' },
            { value: 'low', label: 'Low' },
            { value: 'out', label: 'Out' },
            { value: 'archived', label: 'Archived' },
          ]}
        />
        <div className="flex flex-col gap-3 sm:flex-row">
          <select className="field sm:max-w-[180px]" aria-label="Category" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">All categories</option>
            {CATEGORIES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <input className="field sm:max-w-xs" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or SKU" aria-label="Filter products" />
          <div className="inline-flex rounded-2xl p-1" style={{ background: 'var(--surface-2)' }}>
            <button type="button" className={cx('icon-btn', view === 'grid' && 'bg-[var(--surface)] text-[var(--ink)]')} aria-label="Grid view" onClick={() => setView('grid')}>
              <LayoutGrid size={16} />
            </button>
            <button type="button" className={cx('icon-btn', view === 'list' && 'bg-[var(--surface)] text-[var(--ink)]')} aria-label="List view" onClick={() => setView('list')}>
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {visible.length ? (
        view === 'grid' ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((product) => {
                const state = stockState(product, settings.lowStockThreshold)
                const meter = Math.min(100, (product.stock / 60) * 100)
                return (
                  <article key={product.id} className="card overflow-hidden">
                    <div className="flex h-28 items-end px-4 py-3" style={{ background: WASHES[product.category] || WASHES.Home }}>
                      <span className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-semibold text-[#1c1915]">{product.category}</span>
                    </div>
                    <div className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="font-medium">{product.name}</h2>
                          <p className="text-xs text-[var(--muted)]">{product.sku}</p>
                        </div>
                        <StatusBadge status={state} />
                      </div>
                      <div className="flex items-end justify-between">
                        <p className="font-display text-2xl">{formatMoney(product.price, currency)}</p>
                        <p className="text-xs text-[var(--muted)]">{formatNumber(product.sold)} sold</p>
                      </div>
                      <div>
                        <div className="mb-1 flex justify-between text-xs text-[var(--muted)]">
                          <span>On hand</span>
                          <span className="tabular-nums">{product.stock}</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full" style={{ background: 'var(--surface-2)' }}>
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${product.stock === 0 ? 100 : meter}%`,
                              background: state === 'out' ? 'var(--bad)' : state === 'low' ? 'var(--warn)' : 'var(--accent)',
                              opacity: product.stock === 0 ? 0.35 : 1,
                            }}
                          />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Link className="btn btn-secondary flex-1" to={`/orders?product=${product.id}`}>Sales</Link>
                        <button type="button" className="icon-btn border" style={{ borderColor: 'var(--line)' }} aria-label={`Edit ${product.name}`} onClick={() => setForm(product)}>
                          <Pencil size={16} />
                        </button>
                        <button type="button" className="icon-btn border" style={{ borderColor: 'var(--line)' }} aria-label={`Delete ${product.name}`} onClick={() => setPendingDelete(product)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
            <div className="card mt-4 overflow-hidden">
              <Pagination page={safePage} pageCount={pageCount} total={rows.length} onPage={setPage} />
            </div>
          </>
        ) : (
          <section className="card overflow-hidden">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Sold</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {visible.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-xs text-[var(--muted)]">{product.sku}</p>
                      </td>
                      <td>{product.category}</td>
                      <td className="tabular-nums">{formatMoney(product.price, currency)}</td>
                      <td><StatusBadge status={stockState(product, settings.lowStockThreshold)} /></td>
                      <td className="tabular-nums">{formatNumber(product.sold)}</td>
                      <td>
                        <div className="flex justify-end gap-1">
                          <button type="button" className="icon-btn" aria-label={`Edit ${product.name}`} onClick={() => setForm(product)}><Pencil size={16} /></button>
                          <button type="button" className="icon-btn" aria-label={`Delete ${product.name}`} onClick={() => setPendingDelete(product)}><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={safePage} pageCount={pageCount} total={rows.length} onPage={setPage} />
          </section>
        )
      ) : (
        <section className="card">
          <EmptyState title="No products in this view" body="Clear the filters or add a piece to the catalog." />
        </section>
      )}

      <Modal open={Boolean(form)} title={form?.id ? 'Edit product' : 'New product'} onClose={() => setForm(null)}>
        {form ? (
          <form className="space-y-4" onSubmit={submit}>
            <Field label="Name">
              <input className="field" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="SKU">
                <input className="field" value={form.sku} onChange={(event) => setForm({ ...form, sku: event.target.value })} required />
              </Field>
              <Field label="Category">
                <select className="field" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                  {CATEGORIES.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Price">
                <input className="field" type="number" min="0.01" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required />
              </Field>
              <Field label="Stock">
                <input className="field" type="number" min="0" step="1" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} required />
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={Boolean(form.archived)} onChange={(event) => setForm({ ...form, archived: event.target.checked })} />
              Archive this product
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn btn-secondary" onClick={() => setForm(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save product</button>
            </div>
          </form>
        ) : null}
      </Modal>

      <Modal open={Boolean(pendingDelete)} title="Remove product" onClose={() => setPendingDelete(null)}>
        <p className="text-sm text-[var(--muted)]">
          {pendingDelete ? `${pendingDelete.name} can be removed when it has no order history. Otherwise, archive it.` : ''}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn btn-secondary" onClick={() => setPendingDelete(null)}>Keep</button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              deleteProduct(pendingDelete.id)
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
