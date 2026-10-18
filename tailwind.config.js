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
        prahari: {
          orange: '#FF5A1F',
          orangeHover: '#EA580C',
          peach: '#FFF4EC',
          peachBorder: '#FFD8BF',
          peachText: '#E04F16',
        },
        dark: {
          canvas: '#0a0a0a',
          sidebar: '#191a19',
          card: '#191a19',
          cardHover: '#2a2b2a',
          border: '#414441',
        }
      },
      boxShadow: {
        card: '0 4px 24px rgba(0, 0, 0, 0.04)',
        cardDark: '0 8px 32px rgba(0, 0, 0, 0.35)',
        glowOrange: '0 0 20px rgba(25, 26, 25, 0.25)',
      }
    },
  },
  plugins: [],
};
