<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import HabitCard from '../components/HabitCard.vue'
import ProgressCard from '../components/ProgressCard.vue'
import QuoteCard from '../components/QuoteCard.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import { useHabits } from '../composables/useHabits'
import { useAuth } from '../composables/useAuth'
import { formatLong } from '../utils/date'

const router = useRouter()
const { user } = useAuth()
const { habits, loading, loaded, dueToday, completedToday, fetchHabits, toggleToday, deleteHabit, loadSample } = useHabits()

const today = formatLong(new Date())
const initial = computed(() => (user.value?.name || '?').charAt(0).toUpperCase())
const pendingDelete = ref(null)
const pendingName = computed(() => habits.value.find((h) => h.id === pendingDelete.value)?.name)

onMounted(() => fetchHabits())

function confirmDelete() {
  deleteHabit(pendingDelete.value)
  pendingDelete.value = null
}
</script>

<template>
  <div class="flex items-start justify-between">
    <div>
      <p class="text-xs font-medium uppercase tracking-wide text-ink-soft">{{ today }}</p>
      <h1 class="mt-1 text-3xl">A little better, daily.</h1>
    </div>
    <RouterLink to="/settings" class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft font-semibold text-brand" aria-label="Account">
      {{ initial }}
    </RouterLink>
  </div>

  <div v-if="loading && !loaded" class="mt-8 space-y-3" aria-label="Loading">
    <div v-for="n in 3" :key="n" class="card h-20 animate-pulse" />
  </div>

  <template v-else-if="habits.length">
    <ProgressCard class="mt-6" :done="completedToday" :total="dueToday.length" />
    <QuoteCard />

    <h2 class="mb-3 mt-8 font-semibold">Today's habits</h2>
    <div class="space-y-3">
      <HabitCard v-for="h in habits" :key="h.id" :habit="h"
        @toggle="toggleToday"
        @edit="(id) => router.push(`/habits/${id}/edit`)"
        @delete="(id) => (pendingDelete = id)" />
    </div>
    <RouterLink to="/add" class="btn-primary mt-6">
      <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 6v12M6 12h12" /></svg>
      Add a habit
    </RouterLink>
  </template>

  <section v-else class="card mt-8 p-6 text-center">
    <p class="font-semibold">Hi {{ user?.name }}, let's start small.</p>
    <p class="mt-1 text-sm text-ink-soft">Add one habit you can repeat every day.</p>
    <RouterLink to="/add" class="btn-primary mt-5">Add your first habit</RouterLink>
    <button type="button" class="mt-3 text-sm font-medium text-brand" @click="loadSample">Or try it with sample habits</button>
  </section>

  <ConfirmDialog :open="pendingDelete !== null" title="Delete this habit?"
    :message="`“${pendingName}” and all its check-in history will be removed. This can't be undone.`"
    @confirm="confirmDelete" @cancel="pendingDelete = null" />
</template>
