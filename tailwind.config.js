/** @type {import('tailwindcss').Config} */
// CREW: LEARN's mørke eventday-farver (ed-*) + Velkommen's "varm jord"-farver
// (ink/cream/ember/sage …, spejler src/features/welcome/theme.js — hold i sync).
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // TeamBattle-stil (som app.eventday.dk / den gamle CREW): sort + neon-orange.
        // ed-* bruges af CREW-skallen og LEARN; navnene er bevaret fra LEARN.
        ed: {
          orange: "#ff6600",
          "orange-bright": "#ff8533",
          navy: "#121212",
          "navy-2": "#1c1c1c",
          "navy-3": "#2a2a2a",
          ink: "#0a0a0a",
          mute: "#9a9a9a",
          line: "#2e2e2e",
        },
        battle: {
          black: "#0a0a0a",
          dark: "#121212",
          grey: "#2a2a2a",
          orange: "#ff6600",
          orangeLight: "#ff8533",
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
      boxShadow: {
        neon: "0 0 10px rgba(255,102,0,0.5), 0 0 20px rgba(255,102,0,0.3)",
        "neon-hover": "0 0 20px rgba(255,102,0,0.8), 0 0 40px rgba(255,102,0,0.5)",
        "neon-soft": "0 0 18px rgba(255,102,0,0.25)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Fraunces", "serif"],
      },
    },
  },
  plugins: [],
};
