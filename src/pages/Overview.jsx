import { ArrowUpRight, Banknote, Package, ReceiptText, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import DonutChart from '../components/charts/DonutChart'
import TrendChart from '../components/charts/TrendChart'
import MixList from '../components/MixList'
import PageHeader from '../components/PageHeader'
import RankList from '../components/RankList'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import { ORDER_STATUSES, STATUS_LABEL } from '../data/constants'
import { useStore } from '../context/StoreContext'
import { formatDate, formatMoney, greeting, isoDate, stockState } from '../lib/format'
import { categoryMix, demoToday, getRange, openOrders, snapshot, topProducts, trendSeries } from '../lib/metrics'

export default function Overview() {
  const { orders, products, customers, settings, updateOrderStatus } = useStore()
  const today = demoToday(orders)
  const range = getRange('30d', today)
  const stats = snapshot(orders, range)
  const currency = settings.currency
  const categories = categoryMix(orders, products, range)
  const leaders = topProducts(orders, range, 4)
  const recent = [...orders].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 6)
  const names = new Map(customers.map((customer) => [customer.id, customer.name]))
  const low = products.filter((product) => ['low', 'out'].includes(stockState(product, settings.lowStockThreshold)))
  const clamped = isoDate(today) !== isoDate(new Date())

  return (
    <div>
      <PageHeader
        eyebrow={greeting()}
        title={`${settings.storeName} at a glance`}
        description={`${formatDate(range.start)} – ${formatDate(range.end)}. ${openOrders(orders).length} orders are still moving through fulfillment.`}
        actions={
          <Link to="/analytics" className="btn btn-secondary">
            Open analytics
            <ArrowUpRight size={16} />
          </Link>
        }
      />

      {clamped ? (
        <p className="mb-5 text-sm text-[var(--muted)]">
          Sample activity is shown through {formatDate(isoDate(today))} so the demo year stays in view.
        </p>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={formatMoney(stats.revenue, currency)} delta={stats.revenueDelta} hint="vs prior 30 days" icon={Banknote} />
        <StatCard label="Orders" value={stats.orders.toLocaleString('en-US')} delta={stats.ordersDelta} hint="excluding cancelled" icon={ReceiptText} />
        <StatCard label="Average order" value={formatMoney(stats.aov, currency)} delta={stats.aovDelta} hint="vs prior 30 days" icon={Package} />
        <StatCard label="Buying customers" value={stats.buyers.toLocaleString('en-US')} delta={stats.buyersDelta} hint="placed an order" icon={Users} />
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-5">
        <article className="card p-4 sm:p-5 xl:col-span-3">
          <div className="mb-2 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Revenue and orders</h2>
              <p className="text-xs text-[var(--muted)]">Daily totals for the last 30 days</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[var(--muted)]">
              <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: 'var(--chart-1)' }} /> Revenue</span>
              <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: 'var(--chart-2)' }} /> Orders</span>
            </div>
          </div>
          <TrendChart data={trendSeries(orders, range)} currency={currency} />
        </article>

        <article className="card p-4 sm:p-5 xl:col-span-2">
          <h2 className="text-base font-semibold">Sales by category</h2>
          <p className="mb-2 text-xs text-[var(--muted)]">Share of fulfilled revenue</p>
          {categories.length ? <DonutChart data={categories} currency={currency} /> : null}
          <MixList items={categories} formatValue={(value) => formatMoney(value, currency)} />
        </article>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-5">
        <article className="card overflow-hidden xl:col-span-3">
          <div className="flex items-center justify-between gap-3 px-4 py-4 sm:px-5">
            <div>
              <h2 className="text-base font-semibold">Recent orders</h2>
              <p className="text-xs text-[var(--muted)]">Update a status without leaving the overview</p>
            </div>
            <Link to="/orders" className="text-sm font-medium text-[var(--accent-ink)]">
              All orders
            </Link>
          </div>
          <div className="table-wrap">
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
                {recent.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <p className="font-medium">{order.id}</p>
                      <p className="text-xs text-[var(--muted)]">{formatDate(order.date)}</p>
                    </td>
                    <td>{names.get(order.customerId) || 'Unknown customer'}</td>
                    <td>{order.channel}</td>
                    <td className="tabular-nums">{formatMoney(order.total, currency)}</td>
                    <td>
                      <label className="sr-only" htmlFor={`status-${order.id}`}>
                        Status for {order.id}
                      </label>
                      <select
                        id={`status-${order.id}`}
                        className="field py-1.5 text-xs"
                        value={order.status}
                        onChange={(event) => updateOrderStatus(order.id, event.target.value)}
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {STATUS_LABEL[status]}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <div className="grid gap-4 xl:col-span-2">
          <article className="card p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">Stock to watch</h2>
              <Link to="/products" className="text-sm font-medium text-[var(--accent-ink)]">
                Catalog
              </Link>
            </div>
            {low.length ? (
              <ul className="space-y-3">
                {low.map((product) => (
                  <li key={product.id} className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">{product.name}</p>
                      <p className="text-xs text-[var(--muted)]">{product.sku}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm tabular-nums">{product.stock}</span>
                      <StatusBadge status={stockState(product, settings.lowStockThreshold)} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-[var(--muted)]">Every active product is above the stock threshold.</p>
            )}
          </article>
          <article className="card p-4 sm:p-5">
            <h2 className="mb-4 text-base font-semibold">Top products</h2>
            <RankList items={leaders} currency={currency} />
          </article>
        </div>
      </section>
    </div>
  )
}
