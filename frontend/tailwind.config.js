/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class", // toggled via a "dark" class on <html>, controlled in ThemeToggle
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: "#C96442", // warm terracotta accent, used sparingly (buttons, active states)
          hover: "#B5563A",
        },
        surface: {
          light: "#FFFFFF",
          soft: "#F7F6F3",
          sidebar: "#FAF9F6",
        },
        surfacedark: {
          DEFAULT: "#1E1E1D",
          soft: "#262625",
          sidebar: "#181817",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0, transform: "translateY(4px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        bounce1: {
          "0%, 60%, 100%": { transform: "translateY(0)", opacity: 0.5 },
          "30%": { transform: "translateY(-4px)", opacity: 1 },
        },
      },
      animation: {
        fadeIn: "fadeIn 0.25s ease-out",
        bounce1: "bounce1 1.2s infinite",
      },
    },
  },
  plugins: [],
};
