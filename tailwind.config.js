/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0F766E',
        critical: '#DC2626',
        warning: '#D97706',
        background: '#F8F9FA',
        text: '#1A1A1A'
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Merriweather', 'serif'],
      },
      borderRadius: {
        'sm': '4px',
        'md': '6px',
      }
    },
  },
  plugins: [],
}
