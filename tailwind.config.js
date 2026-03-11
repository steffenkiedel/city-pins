/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ocean: '#1a3a5c',
        land: '#2d5a27',
        landHover: '#4a8a3f',
        landCorrect: '#22c55e',
        landWrong: '#ef4444',
        pinColor: '#f59e0b',
      }
    }
  },
  plugins: []
}
