import { tailwindTheme } from "./src/theme/tokens.js";

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      inherit: "inherit",
      ...tailwindTheme.colors,
    },
    extend: {
      borderRadius: tailwindTheme.borderRadius,
      fontFamily: tailwindTheme.fontFamily,
      boxShadow: tailwindTheme.boxShadow,
    },
  },
  plugins: [],
};
