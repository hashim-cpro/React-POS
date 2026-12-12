/**
 * ---------------------------------------------------------------------------
 *  COLOR SYSTEM — the single source of truth for every color in the app.
 * ---------------------------------------------------------------------------
 *
 *  To change a color, edit it here. Nothing else in the codebase should
 *  contain a hex code or a default Tailwind palette class (gray-500, red-50…).
 *
 *  - `themeColors` holds the theme-aware tokens. Each one has a light and a
 *    dark value. They are emitted as CSS variables (`--color-<name>`, as
 *    "R G B" channels) on :root and on [data-theme="dark"], so switching
 *    theme is just flipping the `data-theme` attribute on <html>
 *    (see src/utils/theme.js).
 *  - `staticColors` never change with the theme (e.g. printed receipts).
 *
 *  Every token becomes a normal Tailwind color, so all utilities and opacity
 *  modifiers work: `bg-accent-primary`, `text-error`, `bg-success/10`,
 *  `border-border-color`, `fill-text-tertiary`, `ring-accent-primary/50` …
 *
 *  Outside of class names (charts, inline styles, third-party theming) use
 *  `themeColor("chart-1")` from src/utils/theme.js, which returns
 *  `rgb(var(--color-chart-1))` and therefore also follows the theme.
 * ---------------------------------------------------------------------------
 */
export const themeColors = {
  // Surfaces
  "bg-primary": { light: "#f6f8fc", dark: "#111827" }, // app background
  "bg-secondary": { light: "#ffffff", dark: "#1f2937" }, // cards, panels, modals
  "bg-tertiary": { light: "#f3f4f6", dark: "#374151" }, // table headers, subtle fills
  "input-bg": { light: "#e6e9f3", dark: "#374151" },

  // Text & icons
  "text-primary": { light: "#1f2937", dark: "#f9fafb" },
  "text-secondary": { light: "#4b5563", dark: "#d1d5db" },
  "text-tertiary": { light: "#9db2ce", dark: "#6b7280" }, // muted text, placeholders, inactive icons
  "on-accent": { light: "#ffffff", dark: "#ffffff" }, // text/icons on accent or status backgrounds

  // Lines
  "border-color": { light: "#e5e7eb", dark: "#374151" },

  // Brand
  "accent-primary": { light: "#9747ff", dark: "#9747ff" },
  "accent-primary-hover": { light: "#7a2ee0", dark: "#a95fff" },
  "accent-secondary": { light: "#ff5364", dark: "#ff5364" },
  "accent-secondary-hover": { light: "#d14452", dark: "#ff6b7a" },

  // Status
  success: { light: "#33d6a6", dark: "#059669" },
  warning: { light: "#ff8c37", dark: "#d97706" },
  error: { light: "#ec3750", dark: "#dc2626" },
  info: { light: "#338eda", dark: "#2563eb" },

  // Modal backdrop (use with an opacity modifier: bg-overlay/50)
  overlay: { light: "#000000", dark: "#000000" },

  // Data visualisation (categorical series, in order)
  "chart-1": { light: "#9747ff", dark: "#a95fff" },
  "chart-2": { light: "#338eda", dark: "#4f9fe6" },
  "chart-3": { light: "#33d6a6", dark: "#2bb58c" },
  "chart-4": { light: "#ff8c37", dark: "#f59e4c" },
  "chart-5": { light: "#ff5364", dark: "#ff6b7a" },
  "chart-6": { light: "#f1c40f", dark: "#e3b80c" },
  "chart-7": { light: "#5bc0de", dark: "#67c7e3" },
  "chart-8": { light: "#8492a6", dark: "#9aa7b8" },
};

// Things that are not colors but still change with the theme.
const themeExtras = {
  light: { "--shadow-color": "rgba(0, 0, 0, 0.1)", "--hover-bg-alpha": "0.1" },
  dark: { "--shadow-color": "rgba(0, 0, 0, 0.3)", "--hover-bg-alpha": "0.2" },
};

export const staticColors = {
  // Printed receipts are always black on white, whatever the theme.
  paper: "#ffffff",
  ink: "#000000",
};

// ---------------------------------------------------------------------------

const toChannels = (hex) => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

const cssVarsFor = (mode) => ({
  ...Object.fromEntries(
    Object.entries(themeColors).map(([name, values]) => [
      `--color-${name}`,
      toChannels(values[mode]),
    ])
  ),
  ...themeExtras[mode],
});

const tailwindColors = {
  ...Object.fromEntries(
    Object.keys(themeColors).map((name) => [
      name,
      `rgb(var(--color-${name}) / <alpha-value>)`,
    ])
  ),
  // Translucent accent used for hover states (stronger in dark mode).
  "hover-bg": "rgb(var(--color-accent-primary) / var(--hover-bg-alpha))",
  ...staticColors,
  transparent: "transparent",
  current: "currentColor",
  inherit: "inherit",
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  // `dark:` variants follow the same switch as the color tokens.
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    // Replace (not extend) the default palette so only the tokens above can be
    // used — `bg-gray-500` and friends will simply not generate any CSS.
    colors: tailwindColors,
    extend: {
      fontFamily: {
        phantom: ["Phantom Sans", "sans-serif"],
        poppins: ["Poppins", "sans-serif"],
      },
      // Bare `border` / `divide-y` / `ring` classes use these defaults.
      borderColor: { DEFAULT: "rgb(var(--color-border-color))" },
      ringColor: { DEFAULT: "rgb(var(--color-accent-primary) / 0.5)" },
      boxShadow: {
        DEFAULT:
          "var(--shadow-color) 0px 1px 3px 0px, var(--shadow-color) 0px 1px 2px -1px",
        accent: "0px 4px 12px 0px rgb(var(--color-accent-primary) / 0.5)",
      },
    },
  },
  plugins: [
    // Emits the CSS variables for both themes.
    ({ addBase }) => {
      addBase({
        ":root": { ...cssVarsFor("light"), "color-scheme": "light" },
        ':root[data-theme="dark"]': {
          ...cssVarsFor("dark"),
          "color-scheme": "dark",
        },
      });
    },
  ],
};
