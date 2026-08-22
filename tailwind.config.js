/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // We can define custom premium light theme colors if desired,
        // but default Tailwind colors are excellent and standard.
      }
    },
  },
  plugins: [],
}
