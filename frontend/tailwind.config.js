/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        coffee: {
          light: '#FAF7F2',
          medium: '#C4A484',
          dark: '#6F4E37',
          deep: '#2E2A27',
          accent: '#D2691E',
        },
        text: {
          primary: '#333333',
          secondary: '#666666',
        }
      },
      fontFamily: {
        heading: ['"Playfair Display"', 'serif'],
        body: ['Poppins', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 10px 30px -10px rgba(111, 78, 55, 0.1)',
        'premium-hover': '0 20px 40px -15px rgba(111, 78, 55, 0.15)',
        'glass': '0 8px 32px 0 rgba(111, 78, 55, 0.08)',
      },
      backdropBlur: {
        'xs': '2px',
      }
    },
  },
  plugins: [],
}
