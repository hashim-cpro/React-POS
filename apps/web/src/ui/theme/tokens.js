export const themeTokens = {
  color: [
    "accent",
    "accent-hover",
    "accent-pressed",
    "on-accent",
    "accent-text",
    "accent-soft",
    "accent-ghost",
    "coral",
    "plum",
    "canvas",
    "surface",
    "surface-sunken",
    "surface-raised",
    "field",
    "inverse",
    "on-inverse",
    "scrim",
    "border",
    "border-strong",
    "rail-divider",
    "focus",
    "text",
    "text-secondary",
    "text-muted",
    "text-placeholder",
    "icon",
    "success",
    "success-text",
    "success-soft",
    "warning",
    "warning-text",
    "warning-soft",
    "danger",
    "danger-strong",
    "danger-text",
    "danger-soft",
    "info",
    "info-text",
    "info-soft",
    "wholesale",
    "on-wholesale",
    "wholesale-soft",
    "chart-1",
    "chart-2",
    "chart-3",
    "chart-4",
    "chart-5",
    "chart-6",
    "paper",
    "ink",
  ],
  shadow: ["rail", "card", "fab", "popover", "dialog"],
};

export const sizeTokens = [
  "control-sm",
  "control-md",
  "control-lg",
  "control-xl",
  "touch-min",
  "row-compact",
  "row-comfortable",
  "rail",
  "rail-compact",
  "rail-item",
  "rail-item-height",
  "rail-disc",
  "rail-icon",
  "topbar",
  "bottombar",
  "cart",
  "cart-wide",
  "tile-min",
  "content-max",
];

export const durationTokens = ["instant", "fast", "base", "slow", "rail"];

export const layerTokens = ["rail", "sticky", "popover", "dialog", "toast", "palette"];

export const cssVariable = (group, name) => (group === "color" ? `--${name}` : `--${group}-${name}`);

const variableMap = (group, names) => Object.fromEntries(names.map((name) => [name, `var(${cssVariable(group, name)})`]));

export const themeColor = (name) => `var(${cssVariable("color", name)})`;

export const chartColors = themeTokens.color.filter((name) => name.startsWith("chart-")).map(themeColor);

export const tailwindTokens = {
  colors: variableMap("color", themeTokens.color),
  boxShadow: variableMap("shadow", themeTokens.shadow),
  spacing: variableMap("size", sizeTokens),
  transitionDuration: variableMap("dur", durationTokens),
  zIndex: variableMap("z", layerTokens),
};
