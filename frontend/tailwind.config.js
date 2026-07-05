/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Match existing PlantExchange color palette
        forest: '#14532d',
        'green-deep': '#15803d',
        'green-mid': '#16a34a',
        'green-bright': '#22c55e',
        'green-light': '#4ade80',
        'green-pale': '#bbf7d0',
        'green-ghost': '#dcfce7',
        'green-mist': '#f0fdf4',
        'earth-dark': '#292524',
        'earth-mid': '#57534e',
        'earth-light': '#a8a29e',
        'earth-pale': '#e7e5e4',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      borderRadius: {
        'xl': '16px',
        '2xl': '24px',
        '3xl': '32px',
      },
      boxShadow: {
        'green-sm': '0 2px 8px rgba(20,83,45,0.06)',
        'green-md': '0 4px 16px rgba(20,83,45,0.08)',
        'green-lg': '0 8px 32px rgba(20,83,45,0.12)',
        'green-btn': '0 4px 12px rgba(22,163,74,0.3)',
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'fade-up': 'fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards',
        'shimmer': 'shimmer 1.5s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeUp: {
          'from': { opacity: '0', transform: 'translateY(16px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
      },
    },
  },
  plugins: [],
}