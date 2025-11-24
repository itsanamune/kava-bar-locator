/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'kava-primary': '#2d5016',
        'kava-secondary': '#8b9474',
        'kava-accent': '#f4a261',
      }
    },
  },
  plugins: [],
}
