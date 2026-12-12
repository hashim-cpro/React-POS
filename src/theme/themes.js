const presets = import.meta.glob("./presets/*.json", { eager: true, import: "default" });

export const BASE_THEME_ID = "light";
export const SYSTEM_THEME_ID = "system";

const SYSTEM_THEMES = { light: "light", dark: "dark" };
const MERGED_GROUPS = ["color", "effect"];

const definitions = Object.fromEntries(
  Object.entries(presets).map(([path, definition]) => [path.match(/([^/]+)\.json$/)[1], definition])
);

const resolve = (id, lineage = []) => {
  const definition = definitions[id];
  const parentId = definition.extends ?? (id === BASE_THEME_ID ? undefined : BASE_THEME_ID);
  const canInherit = definitions[parentId] && !lineage.includes(parentId);
  const parent = canInherit ? resolve(parentId, [...lineage, id]) : {};

  return {
    ...parent,
    ...definition,
    id,
    name: definition.name ?? id,
    ...Object.fromEntries(
      MERGED_GROUPS.map((group) => [group, { ...parent[group], ...definition[group] }])
    ),
  };
};

const PRIMARY_THEME_IDS = Object.values(SYSTEM_THEMES);

const rank = (theme) => {
  const index = PRIMARY_THEME_IDS.indexOf(theme.id);
  return index === -1 ? PRIMARY_THEME_IDS.length : index;
};

export const themes = Object.keys(definitions)
  .map((id) => resolve(id))
  .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));

export const findTheme = (id) =>
  themes.find((theme) => theme.id === id) ?? themes.find((theme) => theme.id === BASE_THEME_ID);

export const resolveThemePreference = (preference, prefersDark) =>
  findTheme(
    preference === SYSTEM_THEME_ID ? SYSTEM_THEMES[prefersDark ? "dark" : "light"] : preference
  );
