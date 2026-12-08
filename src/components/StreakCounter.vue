<script setup>
defineProps({
  days: { type: Number, required: true },
  unit: { type: String, default: 'day' },
})
</script>

<template>
  <span class="inline-flex items-center gap-1 text-xs font-medium" :class="days ? 'text-brand' : 'text-ink-soft'">
    <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
      <path d="M12 2s5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-4 1-6.5 1-8.5z" />
    </svg>
    {{ days ? `${days}-${unit} streak` : 'Start your streak' }}
  </span>
</template>
