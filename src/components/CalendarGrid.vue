<script setup>
import { computed, ref, watch } from 'vue'
import { toKey, todayKey, fromKey, formatMonth } from '../utils/date'

const props = defineProps({ completions: { type: Array, default: () => [] }, startKey: String })

const now = new Date()
const month = ref(new Date(now.getFullYear(), now.getMonth(), 1))
watch(() => props.startKey, () => (month.value = new Date(now.getFullYear(), now.getMonth(), 1)))

const done = computed(() => new Set(props.completions))
const today = todayKey()
const isCurrentMonth = computed(() => month.value.getFullYear() === now.getFullYear() && month.value.getMonth() === now.getMonth())
const canGoBack = computed(() => !props.startKey || month.value > fromKey(props.startKey))

// Builds the grid: blank cells first so the 1st lands on the right weekday (weeks start Monday).
const cells = computed(() => {
  const y = month.value.getFullYear()
  const m = month.value.getMonth()
  const blanks = (new Date(y, m, 1).getDay() + 6) % 7
  const days = new Date(y, m + 1, 0).getDate()
  const list = Array.from({ length: blanks }, () => null)
  for (let d = 1; d <= days; d++) {
    const key = toKey(new Date(y, m, d))
    list.push({ d, key, done: done.value.has(key), today: key === today, future: key > today })
  }
  return list
})
const monthCount = computed(() => cells.value.filter((c) => c?.done).length)

const move = (n) => (month.value = new Date(month.value.getFullYear(), month.value.getMonth() + n, 1))
</script>

<template>
  <section class="card p-4">
    <div class="flex items-center justify-between">
      <h2 class="font-semibold">{{ formatMonth(month) }}</h2>
      <div class="flex gap-1">
        <button type="button" class="rounded-lg p-1.5 hover:bg-canvas disabled:opacity-30" :disabled="!canGoBack" @click="move(-1)" aria-label="Previous month">
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m15 6-6 6 6 6" /></svg>
        </button>
        <button type="button" class="rounded-lg p-1.5 hover:bg-canvas disabled:opacity-30" :disabled="isCurrentMonth" @click="move(1)" aria-label="Next month">
          <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 6 6 6-6 6" /></svg>
        </button>
      </div>
    </div>

    <div class="mt-3 grid grid-cols-7 gap-y-1 text-center text-xs">
      <span v-for="(d, i) in ['M', 'T', 'W', 'T', 'F', 'S', 'S']" :key="'h' + i" class="py-1 font-medium text-ink-soft">{{ d }}</span>
      <div v-for="(c, i) in cells" :key="i" class="flex justify-center">
        <span v-if="c"
          class="flex h-9 w-9 items-center justify-center rounded-full text-sm"
          :class="[
            c.done && c.today ? 'bg-brand font-semibold text-white' : '',
            c.done && !c.today ? 'bg-brand-soft font-semibold text-brand-dark' : '',
            !c.done && c.today ? 'ring-2 ring-brand/50' : '',
            c.future ? 'text-ink-soft/50' : '',
          ]"
          :aria-label="`${c.key}${c.done ? ', completed' : ''}`">
          {{ c.d }}
        </span>
      </div>
    </div>

    <div class="mt-3 flex justify-between text-xs text-ink-soft">
      <span class="flex items-center gap-1.5"><span class="h-2 w-2 rounded-full bg-brand" /> Completed</span>
      <span>{{ monthCount }} check-in{{ monthCount === 1 ? '' : 's' }} this month</span>
    </div>
  </section>
</template>
