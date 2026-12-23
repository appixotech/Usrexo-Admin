/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#102A43', deep: '#0B2138', soft: '#EBF1F7' },
        amberbrand: { DEFAULT: '#F28C28', deep: '#D97210', soft: '#FFF3E6' },
        ivory: { DEFAULT: '#FAF7F2', deep: '#F2EDE4', border: '#E6DFD3' },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
