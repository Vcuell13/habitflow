<script setup>
import { computed, ref } from 'vue'
import HabitIcon from './HabitIcon.vue'
import StreakCounter from './StreakCounter.vue'
import { currentStreak, doneToday, isDoneForPeriod, isDueToday, frequencyLabel, streakUnit } from '../composables/useHabits'

const props = defineProps({ habit: { type: Object, required: true } })
const emit = defineEmits(['toggle', 'edit', 'delete'])

const menuOpen = ref(false)
const today = computed(() => doneToday(props.habit))
const periodDone = computed(() => isDoneForPeriod(props.habit))
const due = computed(() => isDueToday(props.habit))
// Weekly habit already done earlier this week: show it as done, nothing to undo today.
const lockedDone = computed(() => periodDone.value && !today.value)
const status = computed(() => {
  if (!due.value) return 'Rest day'
  if (lockedDone.value) return 'This week'
  return today.value ? 'Done' : 'Check in'
})

function pick(action) {
  menuOpen.value = false
  emit(action, props.habit.id)
}
</script>

<template>
  <article class="card relative flex items-center gap-4 p-4" :class="{ 'opacity-70': !due }">
    <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-canvas text-brand">
      <HabitIcon :name="habit.icon" class="h-5 w-5" />
    </div>

    <div class="min-w-0 flex-1">
      <h3 class="truncate font-semibold">{{ habit.name }}</h3>
      <p class="truncate text-xs text-ink-soft">
        <span v-if="habit.note">{{ habit.note }} · </span>{{ frequencyLabel(habit.frequency) }}
      </p>
      <StreakCounter :days="currentStreak(habit)" :unit="streakUnit(habit)" />
    </div>

    <div class="flex w-14 flex-col items-center gap-1">
      <button
        type="button"
        @click="emit('toggle', habit.id)"
        :disabled="!due || lockedDone"
        :aria-pressed="periodDone"
        :aria-label="today ? `Undo check-in for ${habit.name}` : `Check in ${habit.name}`"
        class="flex h-9 w-9 items-center justify-center rounded-full border-2 transition active:scale-90 disabled:cursor-default"
        :class="periodDone ? 'border-brand bg-brand text-white' : 'border-brand/40 text-brand hover:border-brand hover:bg-brand-soft disabled:border-black/10 disabled:text-ink-soft disabled:hover:bg-transparent'"
      >
        <svg v-if="periodDone" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
        <svg v-else viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 6v12M6 12h12" /></svg>
      </button>
      <span class="text-[11px] text-ink-soft">{{ status }}</span>
    </div>

    <div class="absolute right-1.5 top-1.5">
      <button type="button" @click="menuOpen = !menuOpen" :aria-expanded="menuOpen" :aria-label="`Options for ${habit.name}`"
        class="rounded-lg p-1 text-ink-soft hover:bg-black/5">
        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor"><circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" /></svg>
      </button>
      <div v-if="menuOpen" class="absolute right-0 z-20 mt-1 w-32 overflow-hidden rounded-xl border border-black/5 bg-white py-1 text-sm shadow-lg">
        <button type="button" class="block w-full px-4 py-2 text-left hover:bg-canvas" @click="pick('edit')">Edit</button>
        <button type="button" class="block w-full px-4 py-2 text-left text-red-600 hover:bg-red-50" @click="pick('delete')">Delete</button>
      </div>
    </div>
  </article>
</template>
