import { cssVariable, tailwindColors } from "./src/theme/tokens.js";

const shadowColor = `var(${cssVariable("effect", "shadow-color")})`;

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    colors: {
      ...tailwindColors,
      transparent: "transparent",
      current: "currentColor",
      inherit: "inherit",
    },
    extend: {
      fontFamily: {
        phantom: ["Phantom Sans", "sans-serif"],
        poppins: ["Poppins", "sans-serif"],
      },
      borderColor: { DEFAULT: "rgb(var(--color-border-color))" },
      ringColor: { DEFAULT: "rgb(var(--color-accent-primary) / 0.5)" },
      boxShadow: {
        DEFAULT: `${shadowColor} 0px 1px 3px 0px, ${shadowColor} 0px 1px 2px -1px`,
        accent: "0px 4px 12px 0px rgb(var(--color-accent-primary) / 0.5)",
      },
    },
  },
  plugins: [],
};
