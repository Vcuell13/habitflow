import { ref, computed } from 'vue'
import { api } from '../api'
import { toKey, todayKey, fromKey, addDays, isWeekend, weekKey } from '../utils/date'

export const FREQUENCIES = [
  { value: 'daily', label: 'Every day' },
  { value: 'weekdays', label: 'Weekdays' },
  { value: 'weekly', label: 'Once a week' },
]
export const frequencyLabel = (value) => FREQUENCIES.find((f) => f.value === value)?.label ?? 'Every day'

export const ICONS = ['leaf', 'drop', 'book', 'steps', 'dumbbell', 'moon']

// Suggests an icon from the habit name (user can still change it).
export function guessIcon(name = '') {
  const n = name.toLowerCase()
  if (/water|drink|hydrat/.test(n)) return 'drop'
  if (/read|book|study|page|learn/.test(n)) return 'book'
  if (/walk|run|step|jog|hike/.test(n)) return 'steps'
  if (/gym|workout|lift|stretch|yoga|exercise/.test(n)) return 'dumbbell'
  if (/sleep|bed|rest|meditat/.test(n)) return 'moon'
  return 'leaf'
}

// ---------- streak logic (works per frequency) ----------
export const isDoneOn = (habit, key) => habit.completions.includes(key)
export const doneToday = (habit) => isDoneOn(habit, todayKey())
export const doneThisWeek = (habit) => {
  const wk = weekKey(new Date())
  return habit.completions.some((k) => weekKey(fromKey(k)) === wk)
}

// "Done" for the current period: today for daily/weekday habits, this week for weekly ones.
export const isDoneForPeriod = (habit) => (habit.frequency === 'weekly' ? doneThisWeek(habit) : doneToday(habit))

// Is the habit expected today? Weekday habits rest on weekends.
export const isDueToday = (habit) => !(habit.frequency === 'weekdays' && isWeekend(new Date()))

export const streakUnit = (habit) => (habit.frequency === 'weekly' ? 'week' : 'day')

export function currentStreak(habit) {
  const done = new Set(habit.completions)

  if (habit.frequency === 'weekly') {
    const weeks = new Set(habit.completions.map((k) => weekKey(fromKey(k))))
    let cursor = new Date()
    if (!weeks.has(weekKey(cursor))) cursor = addDays(cursor, -7) // this week isn't over yet
    let streak = 0
    while (weeks.has(weekKey(cursor))) {
      streak++
      cursor = addDays(cursor, -7)
    }
    return streak
  }

  const skip = habit.frequency === 'weekdays' ? isWeekend : () => false
  const prev = (d) => {
    let p = addDays(d, -1)
    while (skip(p)) p = addDays(p, -1)
    return p
  }
  let cursor = new Date()
  while (skip(cursor)) cursor = addDays(cursor, -1)
  if (!done.has(toKey(cursor))) cursor = prev(cursor) // today still counts as "in progress"
  let streak = 0
  while (done.has(toKey(cursor))) {
    streak++
    cursor = prev(cursor)
  }
  return streak
}

// Start and end dates of the current streak (for the history page).
export function streakRange(habit) {
  const length = currentStreak(habit)
  if (!length) return null
  const sorted = [...habit.completions]
    .filter((k) => habit.frequency !== 'weekdays' || !isWeekend(fromKey(k)))
    .sort()
  const end = fromKey(sorted[sorted.length - 1])
  if (habit.frequency === 'weekly') return { length, start: addDays(end, -7 * (length - 1)), end }
  let start = end
  let counted = 1
  while (counted < length) {
    start = addDays(start, -1)
    if (habit.frequency === 'weekdays' && isWeekend(start)) continue
    counted++
  }
  return { length, start, end }
}

// ---------- shared store ----------
const habits = ref([])
const loading = ref(false)
const loaded = ref(false)
const error = ref('')

function fail(err) {
  error.value = err.message
  setTimeout(() => {
    if (error.value === err.message) error.value = ''
  }, 4000)
}

export function useHabits() {
  const dueToday = computed(() => habits.value.filter(isDueToday))
  const completedToday = computed(() => dueToday.value.filter(isDoneForPeriod).length)

  async function fetchHabits(force = false) {
    if (loaded.value && !force) return
    loading.value = true
    try {
      habits.value = await api('/habits')
      loaded.value = true
    } catch (err) {
      fail(err)
    } finally {
      loading.value = false
    }
  }

  async function addHabit(data) {
    const habit = await api('/habits', { method: 'POST', body: { ...data, today: todayKey() } })
    habits.value.push(habit)
    return habit
  }

  async function updateHabit(id, data) {
    await api(`/habits/${id}`, { method: 'PUT', body: data })
    const habit = habits.value.find((h) => h.id === id)
    if (habit) Object.assign(habit, data)
  }

  async function deleteHabit(id) {
    const before = habits.value
    habits.value = habits.value.filter((h) => h.id !== id)
    try {
      await api(`/habits/${id}`, { method: 'DELETE' })
    } catch (err) {
      habits.value = before
      fail(err)
    }
  }

  // Optimistic: update the screen right away, roll back if the server says no.
  async function toggleToday(id) {
    const habit = habits.value.find((h) => h.id === id)
    if (!habit) return
    const key = todayKey()
    const wasDone = isDoneOn(habit, key)
    habit.completions = wasDone ? habit.completions.filter((k) => k !== key) : [...habit.completions, key]
    try {
      await api(`/habits/${id}/checkins/${key}`, { method: wasDone ? 'DELETE' : 'PUT' })
    } catch (err) {
      habit.completions = wasDone ? [...habit.completions, key] : habit.completions.filter((k) => k !== key)
      fail(err)
    }
  }

  async function loadSample() {
    try {
      habits.value = await api('/habits/sample', { method: 'POST', body: { today: todayKey() } })
    } catch (err) {
      fail(err)
    }
  }

  function reset() {
    habits.value = []
    loaded.value = false
  }

  return {
    habits, loading, loaded, error, dueToday, completedToday,
    fetchHabits, addHabit, updateHabit, deleteHabit, toggleToday, loadSample, reset,
  }
}
