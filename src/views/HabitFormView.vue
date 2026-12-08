<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import HabitIcon from '../components/HabitIcon.vue'
import { useHabits, FREQUENCIES, ICONS, guessIcon } from '../composables/useHabits'

// One form for both "Add habit" (/add) and "Edit habit" (/habits/:id/edit).
const route = useRoute()
const router = useRouter()
const { habits, fetchHabits, addHabit, updateHabit } = useHabits()

const editId = computed(() => (route.params.id ? Number(route.params.id) : null))
const name = ref('')
const note = ref('')
const frequency = ref('daily')
const icon = ref('leaf')
const iconTouched = ref(false)
const error = ref('')
const saving = ref(false)

function fill() {
  if (!editId.value) return
  const h = habits.value.find((x) => x.id === editId.value)
  if (!h) return router.replace('/')
  name.value = h.name
  note.value = h.note
  frequency.value = h.frequency
  icon.value = h.icon
  iconTouched.value = true
}

onMounted(async () => {
  await fetchHabits()
  fill()
})

// Suggest an icon while typing, until the user picks one.
watch(name, (n) => {
  if (!iconTouched.value) icon.value = guessIcon(n)
})

async function save() {
  error.value = ''
  if (!name.value.trim()) return
  saving.value = true
  const data = { name: name.value.trim(), note: note.value.trim(), frequency: frequency.value, icon: icon.value }
  try {
    editId.value ? await updateHabit(editId.value, data) : await addHabit(data)
    router.push('/')
  } catch (err) {
    error.value = err.message
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <RouterLink to="/" class="inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink">
    <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
    Today
  </RouterLink>
  <h1 class="mt-6 text-3xl">{{ editId ? 'Adjust your habit.' : 'Start something good.' }}</h1>
  <p class="mt-1 text-sm text-ink-soft">Small steps make lasting habits.</p>

  <form @submit.prevent="save" class="mt-8 space-y-5">
    <label class="block">
      <span class="label">Habit name</span>
      <input v-model="name" class="field" placeholder="Stretch for 5 minutes" maxlength="40" required />
      <span class="mt-1.5 block text-xs text-ink-soft">Keep it simple and specific.</span>
    </label>

    <label class="block">
      <span class="label">Note <span class="font-normal text-ink-soft">(optional)</span></span>
      <input v-model="note" class="field" placeholder="e.g. 8 glasses" maxlength="40" />
    </label>

    <label class="block">
      <span class="label">Frequency</span>
      <select v-model="frequency" class="field appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%236B7570%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_1rem_center] bg-no-repeat">
        <option v-for="f in FREQUENCIES" :key="f.value" :value="f.value">{{ f.label }}</option>
      </select>
    </label>

    <fieldset>
      <legend class="label">Icon</legend>
      <div class="flex gap-2">
        <button v-for="i in ICONS" :key="i" type="button" @click="icon = i; iconTouched = true"
          :aria-pressed="icon === i" :aria-label="`Icon ${i}`"
          class="flex h-11 w-11 items-center justify-center rounded-xl border transition"
          :class="icon === i ? 'border-brand bg-brand-soft text-brand' : 'border-black/10 bg-white text-ink-soft hover:text-ink'">
          <HabitIcon :name="i" class="h-5 w-5" />
        </button>
      </div>
    </fieldset>

    <p class="flex gap-3 rounded-2xl bg-brand-soft p-4 text-sm text-brand-dark">
      <HabitIcon name="leaf" class="h-5 w-5 shrink-0" />
      Start small. A habit you can repeat is better than a perfect plan.
    </p>

    <p v-if="error" role="alert" class="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>
    <div>
      <button type="submit" class="btn-primary" :disabled="!name.trim() || saving">
        {{ saving ? 'Saving…' : editId ? 'Save Changes' : 'Save Habit' }}
      </button>
      <p class="mt-2 text-center text-xs text-ink-soft">Your next small step starts today.</p>
    </div>
  </form>
</template>
