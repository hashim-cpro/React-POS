import { cssVariable, themeTokens } from "./tokens";

const toChannels = (hex) => {
  const digits = hex.replace("#", "");
  const full = digits.length === 3 ? [...digits].map((digit) => digit + digit).join("") : digits;
  return [0, 2, 4].map((offset) => parseInt(full.slice(offset, offset + 2), 16)).join(" ");
};

const formatters = { color: toChannels };

export default function applyTheme(theme, root = document.documentElement) {
  Object.entries(themeTokens).forEach(([group, names]) =>
    names.forEach((name) => {
      const value = theme[group]?.[name];
      if (value === undefined) return;
      const format = formatters[group] ?? String;
      root.style.setProperty(cssVariable(group, name), format(value));
    })
  );
  root.style.colorScheme = theme.type;
  root.dataset.theme = theme.type;
}
