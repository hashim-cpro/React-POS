// Theme management utilities.
// The colors themselves live in tailwind.config.js — this file only decides
// which theme is active by setting `data-theme` on <html>.

/**
 * A color token as a CSS color string, for places where a Tailwind class
 * can't be used (chart libraries, inline styles, third-party theme objects).
 * Follows the active theme automatically.
 *
 *   themeColor("chart-1")           -> "rgb(var(--color-chart-1))"
 *   themeColor("accent-primary", 0.2) -> "rgb(var(--color-accent-primary) / 0.2)"
 */
export const themeColor = (token, alpha) =>
  alpha === undefined
    ? `rgb(var(--color-${token}))`
    : `rgb(var(--color-${token}) / ${alpha})`;

export const CHART_COLORS = Array.from({ length: 8 }, (_, i) =>
  themeColor(`chart-${i + 1}`)
);

export const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";
};

export const getSystemTheme = () => {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

export const initializeTheme = (userPreference = "system") => {
  const theme = userPreference === "system" ? getSystemTheme() : userPreference;
  applyTheme(theme);
  return theme;
};
