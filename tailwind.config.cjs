/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f8f4eb',
          100: '#f1e8d7',
          200: '#e4d2ad',
          300: '#d8c39a',
          400: '#c5a96b',
          500: '#a48245',
          600: '#806137',
          700: '#5f461c',
          800: '#413321',
          900: '#22170c',
        },
      },
      fontFamily: {
        heading: ['"Barlow Condensed"', 'Impact', 'sans-serif'],
        sans: ['Inter', '"Segoe UI"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 18px 45px rgba(216, 195, 154, 0.18)',
      },
    },
  },
  plugins: [],
}
