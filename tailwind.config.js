/** @type {import('tailwindcss').Config} */
export default {
  content: ["./app/**/*.{js,jsx}", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        wine: "#572e35",
        ink: "#241719",
        cream: "#fbf8f3",
        gold: "#c6a66b",
      },
      fontFamily: {
        // next/font variables from app/fonts.js, then the original names.
        sans: [
          "var(--font-dm-sans)",
          "var(--font-dm-sans-ext)",
          "DM Sans",
          "sans-serif",
        ],
        display: [
          "var(--font-playfair)",
          "var(--font-playfair-ext)",
          "Playfair Display",
          "serif",
        ],
      },
    },
  },
  plugins: [],
};
