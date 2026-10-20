/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'mine-shaft': {
          50: '#fafafa',
          100: '#f4f5f4',
          200: '#e5e6e5',
          300: '#d5d7d5',
          400: '#a4a7a4',
          500: '#747774',
          600: '#555855',
          700: '#414441',
          800: '#2a2b2a',
          900: '#191a19',
          950: '#0a0a0a',
          DEFAULT: '#191a19',
        },
        primary: {
          50: '#F7F9F6',
          100: '#EAF2E8',
          200: '#DCE5D8',
          300: '#A3B89B',
          400: '#4CAF50',
          500: '#2E7D5B',
          600: '#205C43',
          700: '#184834',
          800: '#133929',
          900: '#0E2A1E',
          950: '#081B13',
          DEFAULT: '#2E7D5B',
        },
        forest: {
          DEFAULT: '#2E7D5B',
          hover: '#205C43',
          deep: '#205C43',
          fresh: '#4CAF50',
          sage: '#A3B89B',
          pale: '#DCE5D8',
        },
        prahari: {
          orange: '#FF5A1F',
          orangeHover: '#EA580C',
          peach: '#FFF4EC',
          peachBorder: '#FFD8BF',
          peachText: '#E04F16',
        },
        dark: {
          canvas: '#101510',
          sidebar: '#0C100C',
          card: '#181F19',
          cardHover: '#202A21',
          border: '#303B30',
        }
      },
      boxShadow: {
        card: '0 4px 24px rgba(32, 40, 32, 0.04)',
        cardDark: '0 8px 32px rgba(0, 0, 0, 0.45)',
        glowOrange: '0 0 20px rgba(249, 115, 22, 0.25)',
        glowGreen: '0 0 20px rgba(46, 125, 91, 0.3)',
      }
    },
  },
  plugins: [],
};
