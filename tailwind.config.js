/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Satoshi', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Remapped globally to Saark Exploration Industrial Navy / Steel Blue
        'brand-navy': {
          50: '#f0f5fb',
          100: '#dce7f5',
          200: '#b9d0ec',
          300: '#85b0e0',
          400: '#4a85cc',
          500: '#176c9a',
          600: '#1d4f8a',
          700: '#0b2035',
          800: '#0b2035',
          900: '#0b2035',
          950: '#081529',
        },
        // Saark Exploration signature industrial orange
        'brand-orange': {
          400: '#fb923c',
          500: '#f58220',
          600: '#e06f0c',
        },
      },
    },
  },
  plugins: [],
};
