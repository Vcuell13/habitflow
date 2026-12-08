<script setup>
import { useRoute } from 'vue-router'
import BottomNav from './components/BottomNav.vue'
import { useHabits } from './composables/useHabits'

const route = useRoute()
const { error } = useHabits()
</script>

<template>
  <div class="mx-auto flex min-h-screen max-w-md flex-col bg-canvas font-sans text-ink">
    <main class="flex-1 px-5 pt-8" :class="route.meta.auth ? 'pb-28' : 'pb-10'">
      <RouterView />
    </main>
    <BottomNav v-if="route.meta.auth" />

    <Transition enter-from-class="opacity-0 translate-y-2" leave-to-class="opacity-0" enter-active-class="transition" leave-active-class="transition">
      <div v-if="error" role="alert"
        class="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-sm rounded-xl bg-ink px-4 py-3 text-center text-sm text-white shadow-lg">
        {{ error }}
      </div>
    </Transition>
  </div>
</template>
