/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#4B0082', light: '#6A0DAD', dark: '#2D0050' },
        accent: { DEFAULT: '#C41E3A', light: '#E8294E' },
      }
    },
  },
  plugins: [],
}
