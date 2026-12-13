/**
 * Date helpers.
 *
 * All dates in VYORA are stored as `YYYY-MM-DD` strings (local calendar days,
 * not UTC) so a sale recorded at 11 pm in India never lands on the next day.
 */

/** Parse a `YYYY-MM-DD` string into a Date at local midnight. */
export function parseISODate(value) {
  if (!value) return null
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) return null
  return new Date(year, month - 1, day)
}

/** Format a Date as `YYYY-MM-DD` using local calendar values. */
export function toISODate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayISO() {
  return toISODate(new Date())
}

/** Return a new Date shifted by `days` (negative shifts into the past). */
export function shiftDays(days, from = new Date()) {
  const date = new Date(from)
  date.setDate(date.getDate() + days)
  return date
}

/** `YYYY-MM-DD` for `days` before today. */
export function isoDaysAgo(days) {
  return toISODate(shiftDays(-days))
}

/** `YYYY-MM-DD` for `days` after today. */
export function isoDaysFromNow(days) {
  return toISODate(shiftDays(days))
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** `12 Feb 2026` */
export function formatDate(value, { withYear = true } = {}) {
  const date = parseISODate(value)
  if (!date) return '—'
  const base = `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`
  return withYear ? `${base} ${date.getFullYear()}` : base
}

/** `12 Feb` */
export function formatShortDate(value) {
  return formatDate(value, { withYear: false })
}

/** `Thu` */
export function formatWeekday(value) {
  const date = parseISODate(value)
  return date ? WEEKDAYS_SHORT[date.getDay()] : '—'
}

/** `Thursday, 12 February 2026` */
export function formatLongDate(date = new Date()) {
  const weekday = WEEKDAYS_LONG[date.getDay()]
  const month = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ][date.getMonth()]
  return `${weekday}, ${date.getDate()} ${month} ${date.getFullYear()}`
}

/** `Today`, `Yesterday` or `12 Feb` for compact lists. */
export function formatRelativeDay(value) {
  if (!value) return '—'
  const date = parseISODate(value)
  if (!date) return '—'
  const today = parseISODate(todayISO())
  const diff = Math.round((today - date) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  return formatShortDate(value)
}

/** Days between an ISO date and today (negative when the date is in the future). */
export function daysUntil(value) {
  const date = parseISODate(value)
  if (!date) return null
  const today = parseISODate(todayISO())
  return Math.round((date - today) / 86400000)
}

/** Greeting for the dashboard header. */
export function getGreeting() {
  const hour = new Date().getHours()

  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function getUserGreeting() {
  let user = {}
  try {
    user = JSON.parse(localStorage.getItem('vyora_user') || '{}')
  } catch {
    user = {}
  }
  const firstName = user.name?.trim()?.split(/\s+/)[0] || 'there'
  return `${getGreeting()}, ${firstName}`
}
