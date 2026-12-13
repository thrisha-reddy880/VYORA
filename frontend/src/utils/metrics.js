/**
 * Derived numbers used across the app. Keeping them in one module means the
 * dashboard cards, the chart and the tables can never disagree with each other.
 */

import { daysUntil, shiftDays, toISODate, todayISO } from './date.js'

const sum = (items, pick) =>
  items.reduce((total, item) => total + (Number(pick(item)) || 0), 0)

const byNewest = (a, b) => `${b.date} ${b.time || '00:00'}`.localeCompare(`${a.date} ${a.time || '00:00'}`)

export const sumSales = (sales) => sum(sales, (sale) => sale.amount)
export const sumExpenses = (expenses) => sum(expenses, (expense) => expense.amount)

/** Cards at the top of the dashboard. */
export function getTodaySnapshot(sales, expenses) {
  const today = todayISO()
  const todaySales = sales.filter((sale) => sale.date === today)
  const todayExpenses = expenses.filter((expense) => expense.date === today)
  const salesValue = sumSales(todaySales)
  const expensesValue = sumExpenses(todayExpenses)
  return {
    date: today,
    salesValue,
    expensesValue,
    profit: salesValue - expensesValue,
    saleCount: todaySales.length,
    expenseCount: todayExpenses.length,
    averageBill: todaySales.length ? Math.round(salesValue / todaySales.length) : 0,
  }
}

/** Sales, expenses and profit for each of the last `days` days (oldest first). */
export function getWeeklySeries(sales, expenses, days = 7) {
  return Array.from({ length: days }, (_, index) => {
    const date = toISODate(shiftDays(index - (days - 1)))
    const daySales = sumSales(sales.filter((sale) => sale.date === date))
    const dayExpenses = sumExpenses(expenses.filter((expense) => expense.date === date))
    return { date, sales: daySales, expenses: dayExpenses, profit: daySales - dayExpenses }
  })
}

/** Totals for the current 7-day window. */
export function getWeeklyTotals(sales, expenses) {
  const series = getWeeklySeries(sales, expenses)
  return {
    sales: sum(series, (day) => day.sales),
    expenses: sum(series, (day) => day.expenses),
    profit: sum(series, (day) => day.profit),
    days: series,
  }
}

/** Percentage change, or `null` when there is nothing to compare against. */
export function percentChange(current, previous) {
  const base = Number(previous) || 0
  if (!base) return null
  return Math.round(((Number(current) - base) / base) * 1000) / 10
}

/** Products that reached their reorder level, most urgent first. */
export function getLowStockProducts(products) {
  return products
    .filter((product) => Number(product.stock) <= Number(product.lowStockAt ?? 0))
    .sort((a, b) => a.stock - b.stock)
}

export function getStockStatus(product) {
  const stock = Number(product.stock) || 0
  if (stock <= 0) return { key: 'out', label: 'Out of stock' }
  if (stock <= Number(product.lowStockAt ?? 0)) return { key: 'low', label: 'Low stock' }
  return { key: 'ok', label: 'In stock' }
}

export function getInventoryValue(products) {
  return sum(products, (product) => product.price * product.stock)
}

/** Sales and expenses merged into one feed for "Recent transactions". */
export function getRecentTransactions(sales, expenses, limit = 8) {
  const rows = [
    ...sales.map((sale) => ({
      id: sale.id,
      type: 'sale',
      title: sale.customer || 'Walk-in customer',
      subtitle: `${sale.quantity ?? sale.items?.length ?? 0} items · ${sale.paymentMode}`,
      date: sale.date,
      time: sale.time,
      amount: Number(sale.amount) || 0,
    })),
    ...expenses.map((expense) => ({
      id: expense.id,
      type: 'expense',
      title: expense.description || expense.category,
      subtitle: expense.category,
      date: expense.date,
      time: expense.time,
      amount: -(Number(expense.amount) || 0),
    })),
  ]
  return rows.sort(byNewest).slice(0, limit)
}

/** Adds the computed outstanding amount and a status to each credit record. */

/** Adds computed outstanding amount and status to each credit record. */
export function decorateUdhaar(entries) {
  const today = todayISO()

  return entries.map((entry) => {
    const totalBilled = Number(
      entry.totalBilled ?? entry.totalAmount ?? 0
    )

    const paid = Math.min(
      Number(entry.paid ?? entry.paidAmount ?? 0),
      totalBilled
    )

    const outstanding = Math.max(0, totalBilled - paid)

    let status = 'pending'

    if (outstanding <= 0) {
      status = 'cleared'
    } else if (entry.dueDate && entry.dueDate < today) {
      status = 'overdue'
    }

    return {
      ...entry,
      totalBilled,
      paid,
      outstanding,
      status,
      overdueDays:
        status === 'overdue'
          ? Math.abs(daysUntil(entry.dueDate) ?? 0)
          : 0,
      paidPercent: totalBilled
        ? Math.round((paid / totalBilled) * 100)
        : 0,
    }
  })
}

export function getUdhaarSummary(entries) {
  const rows = decorateUdhaar(entries)
  return {
    rows,
    totalBilled: sum(rows, (row) => row.totalBilled),
    totalPaid: sum(rows, (row) => row.paid),
    totalOutstanding: sum(rows, (row) => row.outstanding),
    pendingCount: rows.filter((row) => row.outstanding > 0).length,
    overdueCount: rows.filter((row) => row.status === 'overdue').length,
    clearedCount: rows.filter((row) => row.status === 'cleared').length,
  }
}

/** Purchases belonging to one customer, newest first. */
export function getCustomerPurchases(sales, customer) {
  if (!customer) return []
  return sales
    .filter(
      (sale) =>
        sale.customerId === customer.id ||
        (sale.customer || '').toLowerCase() === customer.name.toLowerCase(),
    )
    .sort(byNewest)
}

/** Outstanding udhaar for one customer. */
export function getCustomerCredit(udhaar, customer) {
  if (!customer) return 0
  return decorateUdhaar(udhaar)
    .filter(
      (entry) =>
        entry.customerId === customer.id ||
        (entry.customer || '').toLowerCase() === customer.name.toLowerCase(),
    )
    .reduce((total, entry) => total + entry.outstanding, 0)
}

/** Most used payment mode across the given sales. */
export function getTopPaymentMode(sales) {
  const counts = new Map()
  sales.forEach((sale) => {
    const mode = sale.paymentMode || 'Cash'
    counts.set(mode, (counts.get(mode) || 0) + 1)
  })
  let top = 'Cash'
  let max = 0
  counts.forEach((count, mode) => {
    if (count > max) {
      max = count
      top = mode
    }
  })
  return top
}
