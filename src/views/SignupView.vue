<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { useHabits } from '../composables/useHabits'

const router = useRouter()
const { signup } = useAuth()
const { reset } = useHabits()

const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  error.value = ''
  if (password.value.length < 8) {
    error.value = 'Password must be at least 8 characters.'
    return
  }
  busy.value = true
  try {
    await signup(name.value, email.value, password.value)
    reset()
    router.replace('/')
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="pt-10">
    <h1 class="text-3xl">Start small.</h1>
    <p class="mt-1 text-sm text-ink-soft">Create an account to save your habits on any device.</p>

    <form @submit.prevent="submit" class="mt-8 space-y-5" novalidate>
      <label class="block">
        <span class="label">Name</span>
        <input v-model="name" autocomplete="name" class="field" placeholder="Your first name" maxlength="60" required />
      </label>
      <label class="block">
        <span class="label">Email</span>
        <input v-model="email" type="email" autocomplete="email" class="field" placeholder="you@example.com" required />
      </label>
      <label class="block">
        <span class="label">Password</span>
        <input v-model="password" type="password" autocomplete="new-password" class="field" required />
        <span class="mt-1.5 block text-xs text-ink-soft">At least 8 characters.</span>
      </label>
      <p v-if="error" role="alert" class="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>
      <button type="submit" class="btn-primary" :disabled="busy || !name || !email || !password">{{ busy ? 'Creating account…' : 'Create account' }}</button>
    </form>

    <p class="mt-6 text-center text-sm text-ink-soft">
      Already have an account? <RouterLink to="/login" class="font-semibold text-brand">Log in</RouterLink>
    </p>
  </div>
</template>
