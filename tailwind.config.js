/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class", // ✅ Enables dark mode using the 'dark' class
  theme: {
    extend: {
      colors: {
        primary: "#1e40af", // Tailwind's blue-800
      },
    },
  },
  plugins: [],
};
