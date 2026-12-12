export const themeTokens = {
  color: [
    "canvas",
    "surface",
    "surface-muted",
    "field",
    "border",
    "content",
    "content-muted",
    "content-subtle",
    "primary",
    "on-primary",
    "accent",
    "on-accent",
    "success",
    "warning",
    "danger",
    "on-danger",
    "info",
    "overlay",
    "paper",
    "ink",
  ],
  radius: ["control", "card"],
  font: ["body", "display"],
  shadow: ["card", "popover"],
};

export const cssVariable = (group, name) => `--${group}-${name}`;

const asIs = (value) => value;

const mapGroup = (group, format = asIs) =>
  Object.fromEntries(
    themeTokens[group].map((name) => [name, format(`var(${cssVariable(group, name)})`)])
  );

export const tailwindTheme = {
  colors: mapGroup("color", (value) => `rgb(${value} / <alpha-value>)`),
  borderRadius: mapGroup("radius"),
  fontFamily: mapGroup("font"),
  boxShadow: { DEFAULT: `var(${cssVariable("shadow", "card")})`, ...mapGroup("shadow") },
};
