/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        trustora: {
          bg: '#FFFFFF',
          secondary: '#F8F8FA',
          purple: '#7764B8',
          'purple-hover': '#6653A5',
          lavender: '#B8AED4',
          'lavender-surface': '#F0ECF8',
          'green-badge': '#E1F0E2',
          'green-text': '#378748',
          'text-primary': '#171717',
          'text-secondary': '#666666',
          border: '#E3E3E7',
          error: '#D9534F',
          warning: '#E6A23C',
        },
        brand: {
          50: '#F0ECF8',
          100: '#E2DCF3',
          200: '#C9C0E7',
          300: '#B8AED4',
          400: '#9585C9',
          500: '#7764B8', // Primary Brand Purple
          600: '#6653A5',
          700: '#544290',
          800: '#43337B',
          900: '#322562',
        },
        navy: {
          800: '#171717',
          900: '#171717',
          950: '#171717',
        },
        teal: {
          400: '#378748',
          500: '#378748',
          600: '#2F733D',
        }
      },
      borderRadius: {
        'card': '14px',
        'card-lg': '16px',
        'card-xl': '18px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace']
      },
      boxShadow: {
        'subtle': '0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02)',
        'card': '0 2px 8px -2px rgba(0, 0, 0, 0.05), 0 1px 4px -1px rgba(0, 0, 0, 0.03)',
        'card-hover': '0 10px 20px -3px rgba(0, 0, 0, 0.06), 0 4px 6px -2px rgba(0, 0, 0, 0.03)',
        'glow-brand': '0 0 20px -3px rgba(119, 100, 184, 0.25)',
      }
    },
  },
  plugins: [],
}
