import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', "system-ui", "sans-serif"],
        display: ['"Chakra Petch"', '"Inter Variable"', "sans-serif"],
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    logs: false,
    themes: [
      {
        gameverse: {
          "color-scheme": "dark",
          primary: "#8b7bff",
          "primary-content": "#0d0a20",
          secondary: "#ff7ac6",
          accent: "#ffc857",
          "accent-content": "#1f1500",
          neutral: "#241f47",
          "neutral-content": "#e9e6ff",
          "base-100": "#181433",
          "base-200": "#100d24",
          "base-300": "#0b0919",
          "base-content": "#e9e6ff",
          info: "#6cc4ff",
          success: "#4fd6a0",
          warning: "#ffc857",
          error: "#ff7a85",
          "--rounded-btn": "0.625rem",
          "--rounded-box": "1rem",
        },
      },
    ],
  },
};
