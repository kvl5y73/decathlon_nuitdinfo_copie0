/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef0fb',
          100: '#dfe3f6',
          500: '#3643BA',
          600: '#2d38a3',
          900: '#1e245c',
        },
        sport: {
          green: '#16a34a',
          amber: '#f59e0b',
          red: '#dc2626',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
        cardLg: '24px',
        pill: '9999px',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      animation: {
        'float-thumb': 'floatThumb 2s ease-in-out infinite',
        'bump': 'bump 0.2s ease-in-out',
      },
      keyframes: {
        floatThumb: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-2px)' },
        },
        bump: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.25)' },
        },
      },
    },
  },
  plugins: [],
}
