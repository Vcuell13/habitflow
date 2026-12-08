<script setup>
const links = [
  { to: '/', label: 'Today', d: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
  { to: '/add', label: 'Add habit', d: 'M12 8v8M8 12h8M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z' },
  { to: '/history', label: 'History', d: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4' },
]
</script>

<template>
  <nav class="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-white" aria-label="Main">
    <ul class="mx-auto flex max-w-md justify-around pb-[env(safe-area-inset-bottom)] pt-2">
      <li v-for="l in links" :key="l.to">
        <RouterLink :to="l.to" class="flex flex-col items-center gap-1 px-4 py-1 text-xs text-ink-soft" exact-active-class="!text-brand font-semibold">
          <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path :d="l.d" /></svg>
          {{ l.label }}
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>
