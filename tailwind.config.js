/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: { 900: '#0f0f0f', 800: '#1a1a1a', 700: '#2a2a2a' },
        gold: { 400: '#fbbf24', 500: '#f59e0b', 900: '#451a03' }
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] }
    },
  },
  plugins: [],
}