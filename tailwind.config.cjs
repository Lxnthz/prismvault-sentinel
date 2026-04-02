/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#050816",
          900: "#08111f",
          800: "#0c172a",
        },
        mint: {
          400: "#7cf7c4",
          500: "#51e5ad",
        },
        sky: {
          400: "#7aa8ff",
        },
      },
      boxShadow: {
        glass: "0 24px 80px rgba(0, 0, 0, 0.35)",
      },
    },
  },
  plugins: [],
};
