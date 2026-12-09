/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        nutri: {
          50: '#eefaf3',
          100: '#d5f2e2',
          200: '#aee5c9',
          300: '#7ad2a8',
          400: '#45b884',
          500: '#2FA46A',
          600: '#1f8454',
          700: '#1a6945',
          800: '#175439',
          900: '#144530'
        }
      }
    }
  },
  plugins: []
};
