export const themeTokens = {
  color: [
    "bg-primary",
    "bg-secondary",
    "bg-tertiary",
    "input-bg",
    "text-primary",
    "text-secondary",
    "text-tertiary",
    "on-accent",
    "border-color",
    "accent-primary",
    "accent-primary-hover",
    "accent-secondary",
    "accent-secondary-hover",
    "success",
    "warning",
    "error",
    "info",
    "overlay",
    "paper",
    "ink",
    "chart-1",
    "chart-2",
    "chart-3",
    "chart-4",
    "chart-5",
    "chart-6",
    "chart-7",
    "chart-8",
  ],
  effect: ["shadow-color", "hover-bg-alpha"],
};

export const cssVariable = (group, name) => (group === "color" ? `--color-${name}` : `--${name}`);

export const themeColor = (token, alpha) =>
  alpha === undefined ? `rgb(var(--color-${token}))` : `rgb(var(--color-${token}) / ${alpha})`;

export const chartColors = themeTokens.color.filter((name) => name.startsWith("chart-")).map((name) => themeColor(name));

export const tailwindColors = {
  ...Object.fromEntries(
    themeTokens.color.map((name) => [name, `rgb(var(${cssVariable("color", name)}) / <alpha-value>)`])
  ),
  "hover-bg": `rgb(var(${cssVariable("color", "accent-primary")}) / var(${cssVariable("effect", "hover-bg-alpha")}))`,
};
