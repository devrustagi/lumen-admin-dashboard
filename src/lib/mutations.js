import { ORDER_STATUSES } from '../data/constants'
import { isoDate, roundMoney, uid } from './format'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function clean(value) {
  return String(value ?? '').trim()
}

export function addCustomer(state, input) {
  const name = clean(input.name)
  const email = clean(input.email).toLowerCase()
  const location = clean(input.location)
  if (!name) return { state, error: 'Enter a customer name.' }
  if (!EMAIL.test(email)) return { state, error: 'Enter a valid email address.' }
  if (state.customers.some((customer) => customer.email === email)) {
    return { state, error: 'A customer with that email already exists.' }
  }
  const customer = {
    id: uid('cus'),
    name,
    email,
    location: location || 'Unknown',
    region: input.region,
    status: input.status,
    joined: isoDate(new Date()),
  }
  return { state: { ...state, customers: [customer, ...state.customers] }, error: null }
}

export function updateCustomer(state, input) {
  const name = clean(input.name)
  const email = clean(input.email).toLowerCase()
  const location = clean(input.location)
  if (!name) return { state, error: 'Enter a customer name.' }
  if (!EMAIL.test(email)) return { state, error: 'Enter a valid email address.' }
  if (state.customers.some((customer) => customer.email === email && customer.id !== input.id)) {
    return { state, error: 'A customer with that email already exists.' }
  }
  return {
    state: {
      ...state,
      customers: state.customers.map((customer) =>
        customer.id === input.id
          ? { ...customer, name, email, location: location || 'Unknown', region: input.region, status: input.status }
          : customer,
      ),
    },
    error: null,
  }
}

export function deleteCustomer(state, id) {
  if (state.orders.some((order) => order.customerId === id)) {
    return { state, error: 'This customer has orders, so the record stays on file.' }
  }
  return { state: { ...state, customers: state.customers.filter((customer) => customer.id !== id) }, error: null }
}

export function addProduct(state, input) {
  const name = clean(input.name)
  const sku = clean(input.sku).toUpperCase()
  const price = Number(input.price)
  const stock = Number(input.stock)
  if (!name) return { state, error: 'Enter a product name.' }
  if (!sku) return { state, error: 'Enter a SKU.' }
  if (state.products.some((product) => product.sku.toLowerCase() === sku.toLowerCase())) {
    return { state, error: 'That SKU is already in the catalog.' }
  }
  if (!Number.isFinite(price) || price <= 0) return { state, error: 'Price must be greater than zero.' }
  if (!Number.isInteger(stock) || stock < 0) return { state, error: 'Stock must be a whole number.' }
  const product = {
    id: uid('prd'),
    name,
    sku,
    category: input.category,
    price: roundMoney(price),
    stock,
    archived: Boolean(input.archived),
  }
  return { state: { ...state, products: [product, ...state.products] }, error: null }
}

export function updateProduct(state, input) {
  const name = clean(input.name)
  const sku = clean(input.sku).toUpperCase()
  const price = Number(input.price)
  const stock = Number(input.stock)
  if (!name) return { state, error: 'Enter a product name.' }
  if (!sku) return { state, error: 'Enter a SKU.' }
  if (state.products.some((product) => product.sku.toLowerCase() === sku.toLowerCase() && product.id !== input.id)) {
    return { state, error: 'That SKU is already in the catalog.' }
  }
  if (!Number.isFinite(price) || price <= 0) return { state, error: 'Price must be greater than zero.' }
  if (!Number.isInteger(stock) || stock < 0) return { state, error: 'Stock must be a whole number.' }
  return {
    state: {
      ...state,
      products: state.products.map((product) =>
        product.id === input.id
          ? {
              ...product,
              name,
              sku,
              category: input.category,
              price: roundMoney(price),
              stock,
              archived: Boolean(input.archived),
            }
          : product,
      ),
    },
    error: null,
  }
}

export function deleteProduct(state, id) {
  if (state.orders.some((order) => order.items.some((item) => item.productId === id))) {
    return { state, error: 'This product is on existing orders. Archive it instead.' }
  }
  return { state: { ...state, products: state.products.filter((product) => product.id !== id) }, error: null }
}

function adjustStock(products, items, direction) {
  return products.map((product) => {
    const qty = items.filter((item) => item.productId === product.id).reduce((sum, item) => sum + item.qty, 0)
    if (!qty) return product
    return { ...product, stock: Math.max(0, product.stock + direction * qty) }
  })
}

export function addOrder(state, input) {
  const customer = state.customers.find((entry) => entry.id === input.customerId)
  if (!customer) return { state, error: 'Choose a customer.' }
  const merged = new Map()
  for (const line of input.items || []) {
    const qty = Number(line.qty)
    if (!line.productId || !Number.isInteger(qty) || qty < 1) {
      return { state, error: 'Each line needs a product and a quantity of at least 1.' }
    }
    merged.set(line.productId, (merged.get(line.productId) || 0) + qty)
  }
  if (!merged.size) return { state, error: 'Add at least one product.' }

  const items = []
  for (const [productId, qty] of merged) {
    const product = state.products.find((entry) => entry.id === productId)
    if (!product || product.archived) return { state, error: 'One of the selected products is unavailable.' }
    if (product.stock < qty) return { state, error: `Only ${product.stock} of ${product.name} left in stock.` }
    items.push({ productId, name: product.name, qty, price: product.price })
  }

  let serial = Math.floor(1000 + Math.random() * 9000)
  while (state.orders.some((entry) => entry.id === `ORD-${serial}`)) serial += 1
  const order = {
    id: `ORD-${serial}`,
    customerId: customer.id,
    date: isoDate(new Date()),
    status: 'pending',
    channel: input.channel,
    items,
    total: roundMoney(items.reduce((sum, item) => sum + item.qty * item.price, 0)),
    history: [{ status: 'pending', at: new Date().toISOString() }],
  }

  return {
    state: {
      ...state,
      orders: [order, ...state.orders],
      products: adjustStock(state.products, items, -1),
    },
    error: null,
  }
}

export function updateOrderStatus(state, id, status) {
  if (!ORDER_STATUSES.includes(status)) return { state, error: 'Choose a valid status.' }
  const order = state.orders.find((entry) => entry.id === id)
  if (!order || order.status === status) return { state, error: null }
  const wasCancelled = order.status === 'cancelled'
  const nowCancelled = status === 'cancelled'
  let products = state.products
  if (!wasCancelled && nowCancelled) products = adjustStock(products, order.items, 1)
  if (wasCancelled && !nowCancelled) {
    for (const item of order.items) {
      const product = products.find((entry) => entry.id === item.productId)
      if (product && product.stock < item.qty) {
        return { state, error: `${product.name} does not have enough stock to reopen this order.` }
      }
    }
    products = adjustStock(products, order.items, -1)
  }
  return {
    state: {
      ...state,
      products,
      orders: state.orders.map((entry) =>
        entry.id === id
          ? { ...entry, status, history: [...(entry.history || []), { status, at: new Date().toISOString() }] }
          : entry,
      ),
    },
    error: null,
  }
}

export function deleteOrder(state, id) {
  const order = state.orders.find((entry) => entry.id === id)
  if (!order) return { state, error: null }
  const products = order.status === 'cancelled' ? state.products : adjustStock(state.products, order.items, 1)
  return { state: { ...state, products, orders: state.orders.filter((entry) => entry.id !== id) }, error: null }
}

export function updateSettings(state, patch) {
  const next = {
    ...state.settings,
    ...patch,
    notifications: patch.notifications
      ? { ...state.settings.notifications, ...patch.notifications }
      : state.settings.notifications,
  }
  const threshold = Number(next.lowStockThreshold)
  if (!Number.isInteger(threshold) || threshold < 0 || threshold > 200) {
    return { state, error: 'Low-stock threshold must be a whole number from 0 to 200.' }
  }
  if (!clean(next.storeName)) return { state, error: 'Store name is required.' }
  if (!EMAIL.test(clean(next.supportEmail))) return { state, error: 'Enter a valid support email.' }
  next.storeName = clean(next.storeName)
  next.adminName = clean(next.adminName) || 'Studio Admin'
  next.supportEmail = clean(next.supportEmail).toLowerCase()
  next.lowStockThreshold = threshold
  return { state: { ...state, settings: next }, error: null }
}
