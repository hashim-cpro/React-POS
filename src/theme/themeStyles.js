import { cssVariable, themeTokens } from "./tokens.js";

export const BASE_THEME_ID = "light";

export const presetId = (path) => path.match(/([^/\\]+)\.json$/)[1];

const resolve = (definitions, id, lineage = []) => {
  const definition = definitions[id];
  const parentId = definition.extends ?? (id === BASE_THEME_ID ? undefined : BASE_THEME_ID);
  const canInherit = definitions[parentId] && !lineage.includes(parentId);
  const parent = canInherit ? resolve(definitions, parentId, [...lineage, id]) : {};

  return {
    ...parent,
    ...definition,
    id,
    name: definition.name ?? id,
    ...Object.fromEntries(Object.keys(themeTokens).map((group) => [group, { ...parent[group], ...definition[group] }])),
  };
};

const rank = (theme) => theme.order ?? Number.MAX_SAFE_INTEGER;

export const resolveThemes = (presets) => {
  const definitions = Object.fromEntries(presets.map(([path, definition]) => [presetId(path), definition]));
  return Object.keys(definitions)
    .map((id) => resolve(definitions, id))
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
};

const declarations = (theme) =>
  Object.entries(themeTokens).flatMap(([group, names]) =>
    names.filter((name) => theme[group][name] !== undefined).map((name) => `${cssVariable(group, name)}:${theme[group][name]};`)
  );

const selector = (theme) => (theme.id === BASE_THEME_ID ? `:root,[data-theme="${theme.id}"]` : `[data-theme="${theme.id}"]`);

export const themeStylesheet = (themes) =>
  themes.map((theme) => `${selector(theme)}{color-scheme:${theme.scheme};${declarations(theme).join("")}}`).join("\n");
