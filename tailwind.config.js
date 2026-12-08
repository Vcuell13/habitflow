/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F6F7F2',
        brand: { DEFAULT: '#357A55', dark: '#2B6346', soft: '#E6EFE7' },
        ink: { DEFAULT: '#1F2A24', soft: '#6B7570' },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
