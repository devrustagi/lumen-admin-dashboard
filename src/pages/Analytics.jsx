import { Banknote, ReceiptText, ShoppingBag, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import CompareBars from '../components/charts/CompareBars'
import TrendChart from '../components/charts/TrendChart'
import MixList from '../components/MixList'
import PageHeader from '../components/PageHeader'
import RankList from '../components/RankList'
import Segmented from '../components/Segmented'
import StatCard from '../components/StatCard'
import { STATUS_LABEL } from '../data/constants'
import { useStore } from '../context/StoreContext'
import { formatDate, formatMoney } from '../lib/format'
import { channelMix, demoToday, getRange, regionMix, snapshot, statusMix, topProducts, trendSeries, weekdayMix } from '../lib/metrics'

const PRESETS = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
  { value: '12m', label: '12 months' },
  { value: 'ytd', label: 'Year to date' },
]

const STATUS_COLORS = {
  pending: 'var(--chart-2)',
  processing: 'var(--chart-3)',
  shipped: 'var(--chart-4)',
  delivered: 'var(--chart-1)',
  cancelled: 'var(--bad)',
}

export default function Analytics() {
  const { orders, customers, settings } = useStore()
  const [preset, setPreset] = useState('30d')
  const today = demoToday(orders)
  const range = useMemo(() => getRange(preset, today), [preset, today])
  const stats = snapshot(orders, range)
  const currency = settings.currency
  const channels = channelMix(orders, range)
  const regions = regionMix(orders, customers, range)
  const weekdays = weekdayMix(orders, range)
  const leaders = topProducts(orders, range, 5)
  const statuses = statusMix(orders, range).map((item) => ({
    ...item,
    name: STATUS_LABEL[item.name] || item.name,
    color: STATUS_COLORS[item.name],
  }))

  return (
    <div>
      <PageHeader
        eyebrow="Performance"
        title="Analytics"
        description={`${formatDate(range.start)} – ${formatDate(range.end)}. Figures compare with the previous window of the same length.`}
        actions={<Segmented label="Date range" value={preset} onChange={setPreset} options={PRESETS} />}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={formatMoney(stats.revenue, currency)} delta={stats.revenueDelta} hint="vs previous period" icon={Banknote} />
        <StatCard label="Orders" value={stats.orders.toLocaleString('en-US')} delta={stats.ordersDelta} hint="fulfilled orders" icon={ReceiptText} />
        <StatCard label="Average order" value={formatMoney(stats.aov, currency)} delta={stats.aovDelta} hint="vs previous period" icon={ShoppingBag} />
        <StatCard label="Buying customers" value={stats.buyers.toLocaleString('en-US')} delta={stats.buyersDelta} hint="unique buyers" icon={Users} />
      </section>

      <article className="card mt-4 p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Revenue trend</h2>
            <p className="text-xs text-[var(--muted)]">Revenue on the left, order count on the right</p>
          </div>
          <div className="flex items-center gap-3 text-xs text-[var(--muted)]">
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: 'var(--chart-1)' }} /> Revenue</span>
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: 'var(--chart-2)' }} /> Orders</span>
          </div>
        </div>
        <TrendChart data={trendSeries(orders, range)} currency={currency} height={320} />
      </article>

      <section className="mt-4 grid gap-4 lg:grid-cols-2">
        <article className="card p-4 sm:p-5">
          <h2 className="text-base font-semibold">Channel mix</h2>
          <p className="mb-2 text-xs text-[var(--muted)]">Fulfilled revenue by where the order was placed</p>
          <CompareBars data={channels} name="Revenue" currency={currency} color="var(--chart-1)" />
        </article>
        <article className="card p-4 sm:p-5">
          <h2 className="text-base font-semibold">Orders by weekday</h2>
          <p className="mb-2 text-xs text-[var(--muted)]">Monday through Sunday inside the selected range</p>
          <CompareBars data={weekdays} dataKey="orders" name="Orders" currency={currency} color="var(--chart-3)" />
        </article>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-3">
        <article className="card p-4 sm:p-5">
          <h2 className="mb-4 text-base font-semibold">Regions</h2>
          <CompareBars data={regions} name="Revenue" direction="row" currency={currency} color="var(--chart-2)" height={280} />
        </article>
        <article className="card p-4 sm:p-5">
          <h2 className="mb-4 text-base font-semibold">Fulfillment mix</h2>
          <MixList items={statuses} formatValue={(value) => `${value} orders`} />
        </article>
        <article className="card p-4 sm:p-5">
          <h2 className="mb-4 text-base font-semibold">Leading products</h2>
          <RankList items={leaders} currency={currency} />
        </article>
      </section>
    </div>
  )
}
