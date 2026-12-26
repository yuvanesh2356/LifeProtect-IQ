/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "#F8F6F0",
        surface: "#FFFFFF",
        navy: "#172342",
        teal: {
          DEFAULT: "#168C83",
          light: "#E8F4EF",
          dark: "#116E67",
        },
        gold: {
          DEFAULT: "#C7A34A",
          light: "#FAF4E4",
        },
        ink: {
          DEFAULT: "#252B38",
          secondary: "#777D89",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 3px rgba(23, 35, 66, 0.05), 0 4px 16px rgba(23, 35, 66, 0.04)",
      },
    },
  },
  plugins: [],
};
