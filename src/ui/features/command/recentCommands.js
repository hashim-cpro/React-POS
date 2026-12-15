const STORAGE_KEY = "orderup-palette-recent";
const LIMIT = 5;

export const loadRecentCommands = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
};

export const rememberCommand = (id) =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify([id, ...loadRecentCommands().filter((recent) => recent !== id)].slice(0, LIMIT)));
