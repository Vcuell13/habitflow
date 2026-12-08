<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { useHabits } from '../composables/useHabits'

const route = useRoute()
const router = useRouter()
const { login } = useAuth()
const { reset } = useHabits()

const email = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  error.value = ''
  busy.value = true
  try {
    await login(email.value, password.value)
    reset()
    router.replace(route.query.redirect || '/')
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="pt-10">
    <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
      <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-8" /><path d="M12 13c0-4 3-7 8-7 0 4-3 7-8 7z" /><path d="M12 15c0-3-2.5-5.5-7-5.5 0 3 2.5 5.5 7 5.5z" /></svg>
    </div>
    <h1 class="mt-6 text-3xl">Welcome back.</h1>
    <p class="mt-1 text-sm text-ink-soft">Log in to keep your streaks going.</p>

    <form @submit.prevent="submit" class="mt-8 space-y-5" novalidate>
      <label class="block">
        <span class="label">Email</span>
        <input v-model="email" type="email" autocomplete="email" class="field" placeholder="you@example.com" required />
      </label>
      <label class="block">
        <span class="label">Password</span>
        <input v-model="password" type="password" autocomplete="current-password" class="field" required />
      </label>
      <p v-if="error" role="alert" class="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>
      <button type="submit" class="btn-primary" :disabled="busy || !email || !password">{{ busy ? 'Logging in…' : 'Log in' }}</button>
    </form>

    <p class="mt-6 text-center text-sm text-ink-soft">
      New here? <RouterLink to="/signup" class="font-semibold text-brand">Create an account</RouterLink>
    </p>
  </div>
</template>
