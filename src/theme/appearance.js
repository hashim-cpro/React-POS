export const APPEARANCE_STORAGE_KEY = "orderup-appearance";

export const TEXT_AREAS = ["product", "table", "cart", "ui"];

export const DEFAULT_APPEARANCE = {
  theme: "light",
  matchDevice: false,
  darkTheme: "dark",
  text: "default",
  textAreas: Object.fromEntries(TEXT_AREAS.map((area) => [area, "auto"])),
  density: "auto",
  motion: "follow",
  speed: 1,
  splash: true,
  focusMode: false,
  productTiles: "text",
  nameLines: "3",
  sizeChip: true,
  highlightMatches: true,
};

export const loadAppearance = () => {
  try {
    return { ...DEFAULT_APPEARANCE, ...JSON.parse(localStorage.getItem(APPEARANCE_STORAGE_KEY)) };
  } catch {
    return DEFAULT_APPEARANCE;
  }
};

export const saveAppearance = (settings) => localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(settings));
