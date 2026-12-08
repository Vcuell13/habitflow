<script setup>
// Simple line icons (drawn as SVG paths) used for habits.
defineProps({ name: { type: String, default: 'leaf' } })
const paths = {
  leaf: ['M12 21v-8', 'M12 13c0-4 3-7 8-7 0 4-3 7-8 7z', 'M12 15c0-3-2.5-5.5-7-5.5 0 3 2.5 5.5 7 5.5z'],
  drop: ['M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z'],
  book: ['M3 5.5C5 4.5 8 4.5 12 6.5v13c-4-2-7-2-9-1z', 'M21 5.5c-2-1-5-1-9 1v13c4-2 7-2 9-1z'],
  steps: ['M7 4c1.7 0 3 1.8 3 4.5S9 13 7.5 13 5 11.5 5 8.5 5.3 4 7 4z', 'M6 15.5h3v2a1.5 1.5 0 0 1-3 0z', 'M16 7c1.7 0 2.5 2 2.5 4.5S17.5 16 16 16s-2.5-1.5-2.5-4.5S14.3 7 16 7z', 'M14.5 18.5h3v1a1.5 1.5 0 0 1-3 0z'],
  dumbbell: ['M6.5 6.5v11', 'M17.5 6.5v11', 'M3.5 9v6', 'M20.5 9v6', 'M6.5 12h11'],
  moon: ['M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z'],
}
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path v-for="(d, i) in paths[name] || paths.leaf" :key="i" :d="d" />
  </svg>
</template>
