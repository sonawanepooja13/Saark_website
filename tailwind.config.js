/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Remapped globally to Saark Exploration Industrial Navy / Steel Blue
        'nexsel-green': {
          50: '#f0f5fb',
          100: '#dce7f5',
          200: '#b9d0ec',
          300: '#85b0e0',
          400: '#4a85cc',
          500: '#2563a8',
          600: '#1d4f8a',
          700: '#163d6b',
          800: '#112f54',
          900: '#0d2240',
          950: '#081529',
        },
        // Saark Exploration signature industrial orange
        'nexsel-orange': {
          400: '#fb923c',
          500: '#f47920',
          600: '#d96514',
        },
      },
    },
  },
  plugins: [],
};
