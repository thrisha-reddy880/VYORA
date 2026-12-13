
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { describeApiError } from '../api/client.js'
import {
  customersApi,
  expensesApi,
  productsApi,
  salesApi,
  udhaarApi,
} from '../api/endpoints.js'
import { todayISO } from '../utils/date.js'
import { AppDataContext } from './appDataContext.js'

const COLLECTIONS = [
  { key: 'products', load: () => productsApi.list() },
  { key: 'sales', load: () => salesApi.list() },
  { key: 'expenses', load: () => expensesApi.list() },
  { key: 'customers', load: () => customersApi.list() },
  { key: 'udhaar', load: () => udhaarApi.list() },
]

const EMPTY = {
  products: [],
  sales: [],
  expenses: [],
  customers: [],
  udhaar: [],
}

function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

function currentTime() {
  return new Date().toTimeString().slice(0, 5)
}

export default function AppDataProvider({ children }) {
  const [data, setData] = useState(EMPTY)
  const [status, setStatus] = useState('loading')
  const [connectionError, setConnectionError] = useState('')
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true

    return () => {
      mounted.current = false
    }
  }, [])

  const load = useCallback(async () => {
    const results = await Promise.allSettled(
      COLLECTIONS.map((collection) => collection.load()),
    )

    if (!mounted.current) return

    const next = {}
    const errors = []

    results.forEach((result, index) => {
      const { key } = COLLECTIONS[index]

      if (result.status === 'fulfilled' && Array.isArray(result.value)) {
        next[key] = result.value
      } else {
        next[key] = EMPTY[key]

        const message =
          result.status === 'rejected'
            ? describeApiError(result.reason)
            : 'The API returned an unexpected response'

        errors.push(`${key}: ${message}`)
      }
    })

    setData(next)
    setConnectionError(errors.join(' | '))
    setStatus('ready')
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const reload = useCallback(async () => {
    setStatus('loading')
    await load()
  }, [load])

  const persist = useCallback((request) => {
    Promise.resolve()
      .then(request)
      .catch((error) => {
        const message = describeApiError(error)

        console.error('[VYORA] Save failed:', message)

        if (mounted.current) {
          setConnectionError(`Save failed: ${message}`)
        }
      })
  }, [])

  const addProduct = useCallback((product) => {
    const record = {
      id: newId('p'),
      name: product.name.trim(),
      category: product.category,
      unit: product.unit || 'piece',
      price: Number(product.price) || 0,
      stock: Number(product.stock) || 0,
      lowStockAt: Number(product.lowStockAt) || 0,
      sku: product.sku?.trim() || newId('SKU').toUpperCase(),
    }

    setData((previous) => ({
      ...previous,
      products: [record, ...previous.products],
    }))

    persist(() => productsApi.create(record))
    return record
  }, [persist])

  const addSale = useCallback((sale) => {
    const items = (sale.items || []).map((item) => ({
      ...item,
      total: Number(item.qty) * Number(item.price),
    }))

    const amount = items.reduce((total, item) => total + item.total, 0)

    const record = {
      id: sale.id || newId('INV'),
      date: sale.date || todayISO(),
      time: sale.time || currentTime(),
      customerId: sale.customerId ?? null,
      customer: sale.customer?.trim() || 'Walk-in customer',
      paymentMode: sale.paymentMode || 'Cash',
      items,
      quantity: items.reduce(
        (total, item) => total + Number(item.qty || 0),
        0,
      ),
      amount: Number(sale.amount) || amount,
      status: sale.paymentMode === 'Credit (Udhaar)' ? 'Credit' : 'Paid',
    }

    setData((previous) => ({
      ...previous,
      sales: [record, ...previous.sales],
      products: previous.products.map((product) => {
        const line = items.find((item) => item.productId === product.id)

        if (!line) return product

        return {
          ...product,
          stock: Math.max(0, Number(product.stock) - Number(line.qty)),
        }
      }),
    }))

    persist(() => salesApi.create(record))
    return record
  }, [persist])

  const addExpense = useCallback((expense) => {
    const record = {
      id: newId('EXP'),
      date: expense.date || todayISO(),
      time: expense.time || currentTime(),
      category: expense.category,
      amount: Number(expense.amount) || 0,
      description: expense.description?.trim() || expense.category,
      recordedBy: expense.recordedBy || 'Shop owner',
    }

    setData((previous) => ({
      ...previous,
      expenses: [record, ...previous.expenses],
    }))

    persist(() => expensesApi.create(record))
    return record
  }, [persist])

  const addCustomer = useCallback((customer) => {
    const record = {
      id: newId('CUS'),
      name: customer.name.trim(),
      phone: customer.phone?.trim() || '',
      email: customer.email?.trim() || '',
      address: customer.address?.trim() || '',
      area: customer.area?.trim() || customer.address?.trim() || '',
      totalPurchases: 0,
      totalSpent: 0,
      orders: 0,
      lastVisit: todayISO(),
    }

    setData((previous) => ({
      ...previous,
      customers: [record, ...previous.customers],
    }))

    persist(() => customersApi.create(record))
    return record
  }, [persist])

  const recordUdhaarPayment = useCallback((entryId, amount) => {
    const payment = Math.max(0, Number(amount) || 0)

    setData((previous) => ({
      ...previous,
      udhaar: previous.udhaar.map((entry) => {
        if (entry.id !== entryId) return entry

        const totalBilled = Number(
          entry.totalBilled ?? entry.totalAmount ?? 0,
        )

        const currentPaid = Number(
          entry.paid ?? entry.paidAmount ?? 0,
        )

        const paid = Math.min(totalBilled, currentPaid + payment)

        return {
          ...entry,
          totalBilled,
          paid,
          outstanding: Math.max(0, totalBilled - paid),
          paidAmount: paid,
          balance: Math.max(0, totalBilled - paid),
          lastPaymentDate: todayISO(),
        }
      }),
    }))

    persist(() => udhaarApi.recordPayment(entryId, payment))
  }, [persist])

  const value = useMemo(() => ({
    ...data,
    status,
    isLoading: status === 'loading',
    source: 'api',
    isDemo: false,
    connectionError,
    reload,
    addProduct,
    addSale,
    addExpense,
    addCustomer,
    recordUdhaarPayment,
  }), [
    data,
    status,
    connectionError,
    reload,
    addProduct,
    addSale,
    addExpense,
    addCustomer,
    recordUdhaarPayment,
  ])

  return (
    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>
  )
}
