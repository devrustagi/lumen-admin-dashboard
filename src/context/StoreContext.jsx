import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { STORAGE_KEY, buildSeed } from '../data/seed'
import { uid } from '../lib/format'
import {
  addCustomer,
  addOrder,
  addProduct,
  deleteCustomer,
  deleteOrder,
  deleteProduct,
  updateCustomer,
  updateOrderStatus,
  updateProduct,
  updateSettings,
} from '../lib/mutations'

const StoreContext = createContext(null)

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return buildSeed()
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed?.customers) || !Array.isArray(parsed?.orders) || !Array.isArray(parsed?.products)) {
      return buildSeed()
    }
    const seed = buildSeed()
    return {
      customers: parsed.customers,
      orders: parsed.orders,
      products: parsed.products,
      settings: {
        ...seed.settings,
        ...parsed.settings,
        notifications: {
          ...seed.settings.notifications,
          ...parsed.settings?.notifications,
        },
      },
    }
  } catch {
    return buildSeed()
  }
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadState)
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    document.documentElement.classList.toggle('dark', state.settings.theme === 'dark')
  }, [state])

  const api = useMemo(() => {
    const toast = (message, tone = 'ok') => {
      const id = uid('toast')
      setToasts((current) => [...current, { id, message, tone }])
      window.setTimeout(() => {
        setToasts((current) => current.filter((item) => item.id !== id))
      }, 3400)
    }

    const commit = (runner, success) => {
      const result = runner(state)
      if (result.error) {
        toast(result.error, 'warn')
        return false
      }
      if (result.state !== state) setState(result.state)
      if (success) toast(success)
      return true
    }

    return {
      ...state,
      toasts,
      dismissToast: (id) => setToasts((current) => current.filter((item) => item.id !== id)),
      toast,
      addCustomer: (input) => commit((current) => addCustomer(current, input), 'Customer saved'),
      updateCustomer: (input) => commit((current) => updateCustomer(current, input), 'Customer updated'),
      deleteCustomer: (id) => commit((current) => deleteCustomer(current, id), 'Customer removed'),
      addProduct: (input) => commit((current) => addProduct(current, input), 'Product saved'),
      updateProduct: (input) => commit((current) => updateProduct(current, input), 'Product updated'),
      deleteProduct: (id) => commit((current) => deleteProduct(current, id), 'Product removed'),
      addOrder: (input) => commit((current) => addOrder(current, input), 'Order created'),
      updateOrderStatus: (id, status) => commit((current) => updateOrderStatus(current, id, status), 'Order updated'),
      deleteOrder: (id) => commit((current) => deleteOrder(current, id), 'Order removed'),
      updateSettings: (patch) => commit((current) => updateSettings(current, patch), null),
      resetData: () => {
        setState(buildSeed())
        toast('Demo data restored')
      },
    }
  }, [state, toasts])

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>
}

export function useStore() {
  const value = useContext(StoreContext)
  if (!value) throw new Error('useStore must be used within StoreProvider')
  return value
}
