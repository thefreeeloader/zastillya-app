/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      colors: {
        linen: {
          50: '#FDFBF7',
          100: '#FAF5EC',
          200: '#F1E8D9',
          300: '#E4D5BE',
        },
        terracotta: {
          50: '#FDF3F0',
          100: '#FBE3DC',
          200: '#F5C4B6',
          400: '#E27457',
          500: '#CC5538',
          600: '#B24328',
          700: '#91341E',
        },
        olive: {
          50: '#F4F6F0',
          100: '#E5EBD9',
          200: '#CCD7B5',
          500: '#6B7F4B',
          600: '#55673A',
          700: '#42502C',
        },
        espresso: {
          600: '#77655B',
          700: '#5A4A42',
          800: '#3D302A',
          900: '#261E1A',
        },
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(38, 30, 26, 0.06)',
        card: '0 10px 28px -6px rgba(38, 30, 26, 0.08)',
        nav: '0 -4px 24px -4px rgba(38, 30, 26, 0.08)',
      },
    },
  },
  plugins: [],
};
