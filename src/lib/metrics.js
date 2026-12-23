import { isoDate, parseISO, percentChange } from './format'

export function revenueOf(orders) {
  return orders.reduce((sum, order) => (order.status === 'cancelled' ? sum : sum + order.total), 0)
}

export function demoToday(orders) {
  const latest = orders.reduce((max, order) => (order.date > max ? order.date : max), '2026-01-06')
  const today = isoDate(new Date())
  if (today < '2026-01-06' || today > latest) return parseISO(latest)
  return new Date()
}

export function getRange(preset, today) {
  const end = isoDate(today)
  if (preset === 'ytd') {
    return { start: `${today.getFullYear()}-01-01`, end, preset }
  }
  const days = preset === '7d' ? 6 : preset === '30d' ? 29 : preset === '90d' ? 89 : 364
  const startDate = new Date(today)
  startDate.setDate(startDate.getDate() - days)
  return { start: isoDate(startDate), end, preset }
}

export function previousRange(range) {
  const start = parseISO(range.start)
  const end = parseISO(range.end)
  const days = Math.round((end - start) / 86400000)
  const prevEnd = new Date(start)
  prevEnd.setDate(prevEnd.getDate() - 1)
  const prevStart = new Date(prevEnd)
  prevStart.setDate(prevStart.getDate() - days)
  return { start: isoDate(prevStart), end: isoDate(prevEnd) }
}

export function ordersInRange(orders, range) {
  return orders.filter((order) => order.date >= range.start && order.date <= range.end)
}

function fulfilled(orders) {
  return orders.filter((order) => order.status !== 'cancelled')
}

export function snapshot(orders, range) {
  const current = ordersInRange(orders, range)
  const previous = ordersInRange(orders, previousRange(range))
  const currentLive = fulfilled(current)
  const previousLive = fulfilled(previous)
  const revenue = revenueOf(current)
  const prevRevenue = revenueOf(previous)
  const count = currentLive.length
  const prevCount = previousLive.length
  const aov = count ? revenue / count : 0
  const prevAov = prevCount ? prevRevenue / prevCount : 0
  const buyers = new Set(currentLive.map((order) => order.customerId)).size
  const prevBuyers = new Set(previousLive.map((order) => order.customerId)).size
  return {
    revenue,
    revenueDelta: percentChange(revenue, prevRevenue),
    orders: count,
    ordersDelta: percentChange(count, prevCount),
    aov,
    aovDelta: percentChange(aov, prevAov),
    buyers,
    buyersDelta: percentChange(buyers, prevBuyers),
  }
}

function eachDate(startIso, endIso) {
  const days = []
  const cursor = parseISO(startIso)
  const end = parseISO(endIso)
  while (cursor <= end) {
    days.push(isoDate(cursor))
    cursor.setDate(cursor.getDate() + 1)
  }
  return days
}

function bucketLabel(dates) {
  if (dates.length === 1) {
    return parseISO(dates[0]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }
  const start = parseISO(dates[0])
  return start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function trendSeries(orders, range) {
  const days = eachDate(range.start, range.end)
  const span = days.length
  const buckets = []
  if (span <= 45) {
    days.forEach((date) => buckets.push([date]))
  } else if (span <= 140) {
    for (let i = 0; i < days.length; i += 7) buckets.push(days.slice(i, i + 7))
  } else {
    const groups = new Map()
    days.forEach((date) => {
      const key = date.slice(0, 7)
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(date)
    })
    groups.forEach((grouped) => buckets.push(grouped))
  }

  return buckets.map((dates) => {
    const set = new Set(dates)
    const matched = orders.filter((order) => set.has(order.date))
    const live = fulfilled(matched)
    const label =
      span > 140
        ? parseISO(dates[0]).toLocaleDateString('en-US', { month: 'short' })
        : bucketLabel(dates)
    return {
      label,
      revenue: Math.round(revenueOf(matched)),
      orders: live.length,
      aov: live.length ? Math.round(revenueOf(matched) / live.length) : 0,
    }
  })
}

export function mixBy(orders, range, keyFn) {
  const map = new Map()
  ordersInRange(orders, range).forEach((order) => {
    if (order.status === 'cancelled') return
    order.items.forEach((item) => {
      const key = keyFn(order, item)
      map.set(key, (map.get(key) || 0) + item.qty * item.price)
    })
  })
  return [...map.entries()]
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value)
}

export function categoryMix(orders, products, range) {
  const lookup = new Map(products.map((product) => [product.id, product.category]))
  return mixBy(orders, range, (_order, item) => lookup.get(item.productId) || 'Other')
}

export function channelMix(orders, range) {
  const map = new Map()
  fulfilled(ordersInRange(orders, range)).forEach((order) => {
    map.set(order.channel, (map.get(order.channel) || 0) + order.total)
  })
  return [...map.entries()]
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value)
}

export function regionMix(orders, customers, range) {
  const lookup = new Map(customers.map((customer) => [customer.id, customer.region]))
  const map = new Map()
  fulfilled(ordersInRange(orders, range)).forEach((order) => {
    const region = lookup.get(order.customerId) || 'Unknown'
    map.set(region, (map.get(region) || 0) + order.total)
  })
  return [...map.entries()]
    .map(([name, value]) => ({ name, value: Math.round(value) }))
    .sort((a, b) => b.value - a.value)
}

export function topProducts(orders, range, limit = 5) {
  const map = new Map()
  fulfilled(ordersInRange(orders, range)).forEach((order) => {
    order.items.forEach((item) => {
      const current = map.get(item.productId) || { id: item.productId, name: item.name, units: 0, revenue: 0 }
      current.units += item.qty
      current.revenue += item.qty * item.price
      current.name = item.name
      map.set(item.productId, current)
    })
  })
  return [...map.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit)
    .map((item) => ({ ...item, revenue: Math.round(item.revenue) }))
}

export function weekdayMix(orders, range) {
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const counts = labels.map((name) => ({ name, orders: 0, revenue: 0 }))
  fulfilled(ordersInRange(orders, range)).forEach((order) => {
    const day = parseISO(order.date).getDay()
    const index = (day + 6) % 7
    counts[index].orders += 1
    counts[index].revenue += order.total
  })
  return counts.map((item) => ({ ...item, revenue: Math.round(item.revenue) }))
}

export function statusMix(orders, range) {
  const labels = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']
  const counts = Object.fromEntries(labels.map((status) => [status, 0]))
  ordersInRange(orders, range).forEach((order) => {
    counts[order.status] = (counts[order.status] || 0) + 1
  })
  return labels.map((name) => ({ name, value: counts[name] }))
}

export function customerRollup(customers, orders) {
  return customers.map((customer) => {
    const related = orders.filter((order) => order.customerId === customer.id && order.status !== 'cancelled')
    const spend = related.reduce((sum, order) => sum + order.total, 0)
    const last = related.reduce((max, order) => (order.date > max ? order.date : max), '')
    return {
      ...customer,
      orderCount: related.length,
      spend: Math.round(spend * 100) / 100,
      lastOrder: last,
    }
  })
}

export function productRollup(products, orders) {
  const sold = new Map()
  orders.forEach((order) => {
    if (order.status === 'cancelled') return
    order.items.forEach((item) => {
      sold.set(item.productId, (sold.get(item.productId) || 0) + item.qty)
    })
  })
  return products.map((product) => ({
    ...product,
    sold: sold.get(product.id) || 0,
  }))
}

export function openOrders(orders) {
  return orders.filter((order) => ['pending', 'processing', 'shipped'].includes(order.status))
}
