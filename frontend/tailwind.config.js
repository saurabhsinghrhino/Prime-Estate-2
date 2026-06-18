/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          light: '#E6C563',
          DEFAULT: '#D4AF37',
          dark: '#AA882C',
          muted: '#C5A880',
        },
        dark: {
          DEFAULT: '#0B0B0B',
          card: '#141414',
          border: '#222222',
          lighter: '#1A1A1A',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Montserrat"', '"Inter"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
