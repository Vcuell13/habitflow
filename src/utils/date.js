// Dates are stored as local "YYYY-MM-DD" keys so streaks follow the user's own day.
export function toKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(date, n) {
  const copy = new Date(date)
  copy.setDate(copy.getDate() + n)
  return copy
}

export const todayKey = () => toKey(new Date())
export const isWeekend = (date) => date.getDay() === 0 || date.getDay() === 6

// Monday of the week the date falls in, as a key.
export function weekKey(date) {
  const offset = (date.getDay() + 6) % 7
  return toKey(addDays(date, -offset))
}

export const formatLong = (date) =>
  date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
export const formatShort = (date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
export const formatMonth = (date) => date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
