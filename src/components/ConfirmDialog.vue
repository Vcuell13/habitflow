<script setup>
defineProps({
  open: Boolean,
  title: { type: String, required: true },
  message: { type: String, default: '' },
  confirmText: { type: String, default: 'Delete' },
})
const emit = defineEmits(['confirm', 'cancel'])
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 sm:items-center" @click.self="emit('cancel')" @keydown.esc="emit('cancel')">
      <div role="alertdialog" aria-modal="true" :aria-label="title" class="w-full max-w-sm rounded-2xl bg-white p-6 font-sans text-ink shadow-xl">
        <h2 class="text-lg font-semibold">{{ title }}</h2>
        <p v-if="message" class="mt-2 text-sm text-ink-soft">{{ message }}</p>
        <div class="mt-6 flex gap-3">
          <button type="button" class="btn-secondary" @click="emit('cancel')">Cancel</button>
          <button type="button" class="flex w-full items-center justify-center rounded-xl bg-red-600 py-3 font-semibold text-white hover:bg-red-700" @click="emit('confirm')">
            {{ confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
