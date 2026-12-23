export const REGIONS = ['West', 'East', 'Midwest', 'South', 'International']

export const CATEGORIES = ['Apparel', 'Home', 'Accessories', 'Footwear']

export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

export const CHANNELS = ['Online', 'Retail', 'Wholesale']

export const CUSTOMER_STATUSES = ['active', 'vip', 'inactive']

export const CURRENCIES = [
  { id: 'USD', label: 'US dollar' },
  { id: 'EUR', label: 'Euro' },
  { id: 'GBP', label: 'British pound' },
]

export const TIMEZONES = [
  { id: 'America/Los_Angeles', label: 'Pacific Time' },
  { id: 'America/Denver', label: 'Mountain Time' },
  { id: 'America/Chicago', label: 'Central Time' },
  { id: 'America/New_York', label: 'Eastern Time' },
  { id: 'Europe/London', label: 'London' },
  { id: 'Europe/Paris', label: 'Central Europe' },
  { id: 'Asia/Kolkata', label: 'India' },
  { id: 'Asia/Tokyo', label: 'Japan' },
]

export const STATUS_LABEL = {
  active: 'Active',
  vip: 'VIP',
  inactive: 'Inactive',
  pending: 'Pending',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  healthy: 'In stock',
  low: 'Low stock',
  out: 'Out of stock',
  archived: 'Archived',
}

export const CHART_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)']
