/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563EB',
          dark: '#1D4ED8',
          light: '#DBEAFE'
        },
        secondary: {
          DEFAULT: '#7C3AED',
          dark: '#5B21B6',
          light: '#EDE9FE'
        },
        accent: {
          success: '#10B981',
          warning: '#F59E0B',
          error: '#EF4444',
          info: '#3B82F6'
        },
        occasion: {
          wedding: '#F59E0B',
          party: '#7C3AED',
          formal: '#1E40AF',
          casual: '#059669',
          college: '#EA580C',
          school: '#2563EB'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif']
      },
      transitionDuration: {
        '200': '200ms'
      }
    },
  },
  plugins: [],
}