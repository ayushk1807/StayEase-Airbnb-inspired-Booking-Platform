/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#18342f",
        cream: "#f7f5ef",
        coral: "#ec6b56",
        sage: "#dfe9df",
      },
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        display: ["Manrope", "sans-serif"],
      },
      boxShadow: {
        card: "0 18px 50px rgba(24, 52, 47, 0.10)",
      },
    },
  },
  plugins: [],
};

