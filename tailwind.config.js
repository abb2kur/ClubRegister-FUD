/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        indigo: {
          950: "#151F35",
          900: "#1B2A4A",
          800: "#22365E",
          700: "#2C4472",
          600: "#3A5590",
        },
        sand: {
          50: "#FBF8F2",
          100: "#F7F3EA",
          200: "#EFE7D6",
        },
        gold: {
          400: "#D9AC4F",
          500: "#C9972B",
          600: "#A97A1E",
        },
        ink: "#1C1C1C",
        slate: {
          500: "#5B6472",
          400: "#7A8290",
        },
        leaf: {
          500: "#2F7D5C",
          600: "#256149",
        },
        rust: {
          500: "#B5502E",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
      },
      backgroundImage: {
        lattice:
          "repeating-linear-gradient(45deg, rgba(201,151,43,0.08) 0, rgba(201,151,43,0.08) 1px, transparent 1px, transparent 14px), repeating-linear-gradient(-45deg, rgba(201,151,43,0.08) 0, rgba(201,151,43,0.08) 1px, transparent 1px, transparent 14px)",
      },
    },
  },
  plugins: [],
};
