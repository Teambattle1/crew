/** @type {import('tailwindcss').Config} */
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
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
