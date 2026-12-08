<script setup>
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { useHabits } from '../composables/useHabits'

const router = useRouter()
const { user, logout } = useAuth()
const { habits, reset } = useHabits()

async function signOut() {
  await logout()
  reset()
  router.replace('/login')
}
</script>

<template>
  <RouterLink to="/" class="inline-flex items-center gap-2 text-sm text-ink-soft hover:text-ink">
    <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
    Today
  </RouterLink>
  <h1 class="mt-6 text-3xl">Account</h1>

  <section class="card mt-6 flex items-center gap-4 p-4">
    <div class="flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-lg font-semibold text-brand">
      {{ (user?.name || '?').charAt(0).toUpperCase() }}
    </div>
    <div class="min-w-0">
      <p class="truncate font-semibold">{{ user?.name }}</p>
      <p class="truncate text-sm text-ink-soft">{{ user?.email }}</p>
    </div>
  </section>

  <p class="mt-3 px-1 text-sm text-ink-soft">You're tracking {{ habits.length }} habit{{ habits.length === 1 ? '' : 's' }}. Your data is saved to your account, so it follows you to any device.</p>

  <button type="button" class="btn-secondary mt-8 text-red-600" @click="signOut">Log out</button>
</template>
