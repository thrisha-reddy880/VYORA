/**
 * Display formatters. Everything is Indian-market first: ₹ currency and the
 * `en-IN` digit grouping (1,23,456) that shop owners expect.
 */

const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const inrDecimal = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const toNumber = (value) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

/** `₹4,320` — the default currency format used across VYORA. */
export function formatCurrency(value) {
  const amount = toNumber(value)
  const sign = amount < 0 ? '-' : ''
  return `${sign}₹${inr.format(Math.abs(amount))}`
}

/** `₹4,320.50` — for places where paise matter. */
export function formatCurrencyPrecise(value) {
  const amount = toNumber(value)
  const sign = amount < 0 ? '-' : ''
  return `${sign}₹${inrDecimal.format(Math.abs(amount))}`
}

/** `₹12k`, `₹1.2L` — compact labels for chart axes. */
export function formatCompactCurrency(value) {
  const amount = toNumber(value)
  const abs = Math.abs(amount)
  const sign = amount < 0 ? '-' : ''
  if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(1)}Cr`
  if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(1)}L`
  if (abs >= 1000) return `${sign}₹${Math.round(abs / 1000)}k`
  return `${sign}₹${inr.format(abs)}`
}

/** `1,284` */
export function formatNumber(value) {
  return inr.format(toNumber(value))
}

/** `+12.4%` / `-8.1%` */
export function formatPercent(value) {
  const amount = toNumber(value)
  const sign = amount > 0 ? '+' : ''
  return `${sign}${amount.toFixed(1)}%`
}

/** `Cash on delivery` -> `CO` (avatar initials, max two letters). */
export function initialsOf(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

/** Turn `purchase_history` or `purchase history` into `Purchase history`. */
export function titleCase(value = '') {
  return value
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^./, (char) => char.toUpperCase())
}

/** Safe percentage of part/total, rounded to one decimal. */
export function percentOf(part, total) {
  const base = toNumber(total)
  if (!base) return 0
  return Math.round((toNumber(part) / base) * 1000) / 10
}
