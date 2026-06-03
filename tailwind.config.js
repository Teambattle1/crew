/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#16201C",
        inkSoft: "#23332C",
        cream: "#F4EEE2",
        cream2: "#FBF7EE",
        paper: "#FFFEFA",
        ember: "#DA6433",
        emberSoft: "#EFA877",
        sage: "#6E9079",
        sageDeep: "#3B5A49",
        gold: "#C49A46",
        line: "#E2D9C7",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        sans: ["DM Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
};
