/** @type {import('tailwindcss').Config} */
// CREW: LEARN's mørke eventday-farver (ed-*) + Velkommen's "varm jord"-farver
// (ink/cream/ember/sage …, spejler src/features/welcome/theme.js — hold i sync).
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ed: {
          orange: "#d4640a",
          "orange-bright": "#ea580c",
          navy: "#0b1730",
          "navy-2": "#142447",
          "navy-3": "#1f3162",
          ink: "#0a0f1f",
          mute: "#7e8aad",
          line: "#243558",
        },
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
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Fraunces", "serif"],
      },
    },
  },
  plugins: [],
};
