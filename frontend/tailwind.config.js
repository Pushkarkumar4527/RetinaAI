/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#080D19',
        sidebar: '#0B1220',
        card: '#111B2D',
        'card-hover': '#17243A',
        cyan: {
          DEFAULT: '#22D3EE',
        },
        electric: '#3B82F6',
        violetAccent: '#8B5CF6',
        slateBorder: '#233149',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
