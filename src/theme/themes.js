import { BASE_THEME_ID, resolveThemes } from "./themeStyles";

const presets = import.meta.glob("./presets/*.json", { eager: true, import: "default" });

export const themes = resolveThemes(Object.entries(presets));

export const themesFor = (scheme) => themes.filter((theme) => theme.scheme === scheme);

export const findTheme = (id) =>
  themes.find((theme) => theme.id === id) ?? themes.find((theme) => theme.id === BASE_THEME_ID);
