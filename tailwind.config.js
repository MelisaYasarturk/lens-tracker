/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./features/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#0F2244",
        accent: "#334C7D",
        background: "#F6F7FB",
        surface: "#FFFFFF",
        success: "#22C55E",
        warning: "#F59E0B",
        danger: "#EF4444",
        darkBackground: "#111827",
        darkSurface: "#1F2937",
      },
      fontFamily: {
        sans: ["SFProDisplay", "Inter"],
      },
      borderRadius: {
        xl2: "28px",
      },
    },
  },
  plugins: [],
};
