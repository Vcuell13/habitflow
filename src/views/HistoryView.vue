<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import CalendarGrid from '../components/CalendarGrid.vue'
import HabitIcon from '../components/HabitIcon.vue'
import { useHabits, streakRange, streakUnit, frequencyLabel } from '../composables/useHabits'
import { fromKey, formatShort, todayKey } from '../utils/date'

const { habits, loading, loaded, fetchHabits } = useHabits()
const selectedId = ref(null)

onMounted(() => fetchHabits())
watch(habits, (list) => {
  if (!list.some((h) => h.id === selectedId.value)) selectedId.value = list[0]?.id ?? null
}, { immediate: true })

const habit = computed(() => habits.value.find((h) => h.id === selectedId.value))
const range = computed(() => (habit.value ? streakRange(habit.value) : null))
const latest = computed(() => {
  const sorted = habit.value ? [...habit.value.completions].sort() : []
  return sorted.length ? sorted[sorted.length - 1] : null
})
const latestLabel = computed(() => {
  if (!latest.value) return ''
  if (latest.value === todayKey()) return 'Today, ' + formatShort(fromKey(latest.value))
  return fromKey(latest.value).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
})
</script>

<template>
  <h1 class="text-3xl">Progress history</h1>
  <p class="mt-1 text-sm text-ink-soft">Every check-in is a step forward.</p>

  <div v-if="loading && !loaded" class="card mt-6 h-72 animate-pulse" />

  <section v-else-if="!habits.length" class="card mt-6 p-6 text-center">
    <p class="text-sm text-ink-soft">Add a habit to start building your history.</p>
    <RouterLink to="/add" class="btn-primary mt-4">Add a habit</RouterLink>
  </section>

  <template v-else-if="habit">
    <label class="card mt-6 flex items-center gap-3 px-4 py-3">
      <HabitIcon :name="habit.icon" class="h-5 w-5 shrink-0 text-brand" />
      <span class="sr-only">Choose a habit</span>
      <select v-model="selectedId" class="w-full appearance-none bg-transparent font-semibold outline-none">
        <option v-for="h in habits" :key="h.id" :value="h.id">{{ h.name }}</option>
      </select>
      <svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0 text-ink-soft" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6" /></svg>
    </label>
    <p class="mt-1 px-1 text-xs text-ink-soft"><span v-if="habit.note">{{ habit.note }} · </span>{{ frequencyLabel(habit.frequency) }}</p>

    <CalendarGrid class="mt-4" :completions="habit.completions" :start-key="habit.createdAt" />

    <section class="mt-4 flex items-center gap-3 rounded-2xl bg-brand-soft p-4">
      <svg viewBox="0 0 24 24" class="h-6 w-6 shrink-0 text-brand" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2s5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-4 1-6.5 1-8.5z" /></svg>
      <div v-if="range">
        <p class="font-semibold text-brand">{{ range.length }} {{ streakUnit(habit) }}{{ range.length === 1 ? '' : 's' }} in a row</p>
        <p class="text-xs text-brand-dark">{{ formatShort(range.start) }} – {{ formatShort(range.end) }} · Keep your rhythm.</p>
      </div>
      <div v-else>
        <p class="font-semibold text-brand">No streak yet</p>
        <p class="text-xs text-brand-dark">Check in today to start one.</p>
      </div>
    </section>

    <div class="mt-4 flex items-center justify-between px-1 text-sm">
      <div>
        <p class="font-semibold">Latest check-in</p>
        <p class="text-xs text-ink-soft">{{ latest ? latestLabel : 'None yet' }}</p>
      </div>
      <p class="text-xs text-ink-soft">{{ habit.completions.length }} total</p>
    </div>
  </template>
</template>
