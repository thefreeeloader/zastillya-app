/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Merriweather', 'Georgia', 'serif'],
      },
      colors: {
        linen: {
          50: '#F7F3EB',
          100: '#EFE8DA',
          200: '#E2D7C3',
          300: '#CFC1A8',
        },
        craft: {
          card: '#FFFDF9',
        },
        terracotta: {
          50: '#FFF4ED',
          100: '#FFE4D4',
          200: '#FBC7A8',
          400: '#EA580C',
          500: '#C2410C',
          600: '#9A3412',
          700: '#7C2D12',
        },
        mustard: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          500: '#D97706',
          600: '#B45309',
          700: '#92400E',
        },
        olive: {
          50: '#F2F7F4',
          100: '#E1EFE6',
          200: '#C2DEC9',
          500: '#5C916C',
          600: '#4A7C59',
          700: '#396245',
        },
        espresso: {
          600: '#786252',
          700: '#594538',
          800: '#3E2C20',
          900: '#2B1D14',
        },
      },
      boxShadow: {
        soft: '0 3px 12px -2px rgba(92, 58, 33, 0.08), 0 1px 4px -1px rgba(92, 58, 33, 0.05)',
        card: '0 6px 20px -4px rgba(92, 58, 33, 0.11), 0 2px 6px -2px rgba(92, 58, 33, 0.06)',
        nav: '0 10px 28px -6px rgba(62, 44, 32, 0.2), 0 2px 8px -2px rgba(62, 44, 32, 0.08)',
      },
    },
  },
  plugins: [],
};
