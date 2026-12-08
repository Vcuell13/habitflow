<script setup>
import { ref, onMounted } from 'vue'
import { api } from '../api'

// Quote comes from ZenQuotes through our own API, so there are no CORS problems.
const quote = ref(null)
onMounted(async () => {
  try {
    quote.value = await api('/quote')
  } catch {
    quote.value = null
  }
})
</script>

<template>
  <figure v-if="quote" class="mt-4 rounded-2xl border border-black/5 bg-white/60 px-4 py-3">
    <blockquote class="text-sm italic text-ink">“{{ quote.q }}”</blockquote>
    <figcaption class="mt-1 text-xs text-ink-soft">— {{ quote.a }}</figcaption>
  </figure>
</template>
