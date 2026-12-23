import { isoDate } from '../lib/format'

function mulberry32(seed) {
  let a = seed
  return function next() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick(rng, pairs) {
  const roll = rng()
  let total = 0
  for (const [value, weight] of pairs) {
    total += weight
    if (roll <= total) return value
  }
  return pairs[pairs.length - 1][0]
}

function defaultSettings() {
  return {
    storeName: 'Alder & Co.',
    adminName: 'Studio Admin',
    supportEmail: 'hello@alder.co',
    currency: 'USD',
    timezone: 'America/Los_Angeles',
    theme: 'light',
    lowStockThreshold: 8,
    notifications: {
      orders: true,
      lowStock: true,
      weekly: false,
    },
  }
}

const CUSTOMERS = [
  ['cus_01', 'Maya Chen', 'maya.chen@northwind.io', 'Portland, OR', 'West', 'vip', '2024-11-02'],
  ['cus_02', 'Jonah Adler', 'jonah@adler.studio', 'Brooklyn, NY', 'East', 'active', '2025-02-14'],
  ['cus_03', 'Priya Shah', 'priya.shah@fieldmail.com', 'Austin, TX', 'South', 'vip', '2024-08-19'],
  ['cus_04', 'Elena Voss', 'elena.voss@lakeandco.com', 'Chicago, IL', 'Midwest', 'active', '2025-04-03'],
  ['cus_05', 'Noah Berg', 'noah.berg@pinesupply.co', 'Seattle, WA', 'West', 'active', '2025-01-22'],
  ['cus_06', 'Amira Hassan', 'amira@atelierhassan.com', 'London, UK', 'International', 'vip', '2024-06-11'],
  ['cus_07', 'Chris Dalton', 'chris.dalton@highline.io', 'Denver, CO', 'West', 'active', '2025-05-28'],
  ['cus_08', 'Sofia Alvarez', 'sofia.alvarez@mesa.co', 'Miami, FL', 'South', 'active', '2025-03-09'],
  ['cus_09', 'Henrik Olsen', 'henrik@olsenco.dk', 'Minneapolis, MN', 'Midwest', 'inactive', '2024-12-02'],
  ['cus_10', 'Lila Park', 'lila.park@harborstudio.com', 'San Francisco, CA', 'West', 'active', '2025-07-16'],
  ['cus_11', 'Owen Grant', 'owen.grant@northstation.co', 'Boston, MA', 'East', 'active', '2025-06-01'],
  ['cus_12', 'Fatima Diallo', 'fatima@diallo.fr', 'Paris, FR', 'International', 'active', '2025-02-27'],
  ['cus_13', 'Marcus Bell', 'marcus.bell@redclay.co', 'Atlanta, GA', 'South', 'inactive', '2024-09-18'],
  ['cus_14', 'Hannah Ito', 'hannah.ito@sunnyside.co', 'Los Angeles, CA', 'West', 'active', '2025-08-04'],
].map(([id, name, email, location, region, status, joined]) => ({
  id,
  name,
  email,
  location,
  region,
  status,
  joined,
}))

const PRODUCTS = [
  ['prd_01', 'Merino Crewneck', 'ALD-APP-104', 'Apparel', 128, 36],
  ['prd_02', 'Waxed Field Jacket', 'ALD-APP-220', 'Apparel', 298, 14],
  ['prd_03', 'Indigo Selvedge Jeans', 'ALD-APP-318', 'Apparel', 198, 22],
  ['prd_04', 'Oak Desk Lamp', 'ALD-HOM-014', 'Home', 186, 11],
  ['prd_05', 'Ceramic Pour Over', 'ALD-HOM-088', 'Home', 64, 48],
  ['prd_06', 'Linen Sheet Set', 'ALD-HOM-240', 'Home', 220, 9],
  ['prd_07', 'Cedar Candle', 'ALD-HOM-019', 'Home', 36, 60],
  ['prd_08', 'Leather Weekender', 'ALD-ACC-501', 'Accessories', 340, 7],
  ['prd_09', 'Brass Bottle Opener', 'ALD-ACC-012', 'Accessories', 28, 4],
  ['prd_10', 'Trail Runner', 'ALD-FTW-077', 'Footwear', 168, 0],
  ['prd_11', 'Wool Beanie', 'ALD-APP-044', 'Apparel', 42, 53],
  ['prd_12', 'Stoneware Mug', 'ALD-HOM-033', 'Home', 32, 40],
].map(([id, name, sku, category, price, stock]) => ({
  id,
  name,
  sku,
  category,
  price,
  stock,
  archived: false,
}))

function noonIso(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12).toISOString()
}

export function buildSeed() {
  const rng = mulberry32(20261219)
  const start = new Date(2026, 0, 6).getTime()
  const end = new Date(2026, 11, 19).getTime()
  const orders = []

  for (let i = 0; i < 168; i += 1) {
    const when = new Date(start + rng() * (end - start))
    const date = isoDate(when)
    const pool = date >= '2026-06-01' ? CUSTOMERS.filter((c) => c.status !== 'inactive') : CUSTOMERS
    const weighted = []
    pool.forEach((customer) => {
      const weight = customer.status === 'vip' ? 3 : 1
      for (let n = 0; n < weight; n += 1) weighted.push(customer)
    })
    const customer = weighted[Math.floor(rng() * weighted.length)]

    let status
    if (date >= '2026-12-15') {
      status = pick(rng, [
        ['pending', 0.34],
        ['processing', 0.28],
        ['shipped', 0.24],
        ['delivered', 0.14],
      ])
    } else if (date >= '2026-12-01') {
      status = pick(rng, [
        ['processing', 0.18],
        ['shipped', 0.34],
        ['delivered', 0.4],
        ['cancelled', 0.08],
      ])
    } else {
      status = pick(rng, [
        ['delivered', 0.86],
        ['cancelled', 0.09],
        ['shipped', 0.05],
      ])
    }

    const channel = pick(rng, [
      ['Online', 0.68],
      ['Retail', 0.22],
      ['Wholesale', 0.1],
    ])

    const itemCount = pick(rng, [
      [1, 0.62],
      [2, 0.3],
      [3, 0.08],
    ])
    const items = []
    const used = new Set()
    let guard = 0
    while (items.length < itemCount && guard < 20) {
      guard += 1
      const product = PRODUCTS[Math.floor(rng() * PRODUCTS.length)]
      if (used.has(product.id) || product.stock === 0) continue
      used.add(product.id)
      const qty = pick(rng, [
        [1, 0.72],
        [2, 0.22],
        [3, 0.06],
      ])
      items.push({
        productId: product.id,
        name: product.name,
        qty,
        price: product.price,
      })
    }
    if (!items.length) continue

    const total = Math.round(items.reduce((sum, item) => sum + item.qty * item.price, 0) * 100) / 100
    orders.push({
      id: `ORD-${1601 + i}`,
      customerId: customer.id,
      date,
      status,
      channel,
      items,
      total,
      history: [{ status, at: noonIso(when) }],
    })
  }

  orders.sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))

  return {
    customers: CUSTOMERS.map((customer) => ({ ...customer })),
    products: PRODUCTS.map((product) => ({ ...product })),
    orders,
    settings: defaultSettings(),
  }
}

export const STORAGE_KEY = 'lumen-dashboard-v1'
