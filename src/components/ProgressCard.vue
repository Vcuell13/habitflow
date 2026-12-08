<script setup>
import { computed } from 'vue'
const props = defineProps({ done: Number, total: Number })

const pct = computed(() => (props.total ? (props.done / props.total) * 100 : 0))
const left = computed(() => props.total - props.done)
const title = computed(() => {
  if (!props.total) return 'Rest day'
  if (left.value === 0) return 'All done for today!'
  return props.done ? "You're showing up." : 'A fresh start.'
})
const message = computed(() => {
  if (!props.total) return 'Nothing scheduled today. Enjoy it.'
  if (left.value === 0) return 'Every habit checked. Nice work.'
  if (left.value === 1) return 'One more small win to finish your day.'
  return `${left.value} small wins left today.`
})
</script>

<template>
  <section class="rounded-2xl bg-brand-soft p-4" aria-live="polite">
    <div class="flex justify-between text-sm font-semibold">
      <span>{{ title }}</span>
      <span class="text-brand">{{ done }} of {{ total }}</span>
    </div>
    <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-white/70" role="progressbar" :aria-valuenow="done" aria-valuemin="0" :aria-valuemax="total">
      <div class="h-full rounded-full bg-brand transition-all duration-500" :style="{ width: pct + '%' }" />
    </div>
    <p class="mt-2 text-xs text-brand-dark">{{ message }}</p>
  </section>
</template>
