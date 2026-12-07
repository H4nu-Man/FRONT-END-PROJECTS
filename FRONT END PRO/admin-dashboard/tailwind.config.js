/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Figtree', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#1c2620',
        paper: '#f5f6f2',
        brand: {
          50: '#f1f6ea',
          100: '#dfeacf',
          500: '#5f8a3a',
          600: '#4d7330',
          700: '#3d5a27',
        },
      },
    },
  },
  plugins: [],
};
