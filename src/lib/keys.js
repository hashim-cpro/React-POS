const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

const MODIFIER_FLAGS = { Mod: isMac ? "metaKey" : "ctrlKey", Ctrl: "ctrlKey", Alt: "altKey", Shift: "shiftKey" };
const EXCLUSIVE_FLAGS = ["metaKey", "ctrlKey", "altKey"];

const KEY_LABELS = {
  Mod: isMac ? "⌘" : "Ctrl",
  Ctrl: "Ctrl",
  Alt: isMac ? "⌥" : "Alt",
  Shift: isMac ? "⇧" : "Shift",
  Enter: "↵",
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
  Escape: "Esc",
  Delete: "Del",
};

export const parseCombo = (combo) => {
  const parts = combo.split(" ");
  return { key: parts.at(-1), modifiers: parts.slice(0, -1) };
};

const physicalCode = (key) => {
  if (/^[A-Z]$/.test(key)) return `Key${key}`;
  if (/^[0-9]$/.test(key)) return `Digit${key}`;
  return null;
};

export const matchesCombo = (event, combo) => {
  const { key, modifiers } = parseCombo(combo);
  const wanted = new Set(modifiers.map((modifier) => MODIFIER_FLAGS[modifier]));
  const modifiersMatch =
    EXCLUSIVE_FLAGS.every((flag) => event[flag] === wanted.has(flag)) && (!wanted.has("shiftKey") || event.shiftKey);
  const code = modifiers.includes("Alt") && physicalCode(key);
  return modifiersMatch && (code ? event.code === code : event.key.toLowerCase() === key.toLowerCase());
};

export const comboLabels = (combo) => {
  const { key, modifiers } = parseCombo(combo);
  return [...modifiers, key].map((part) => KEY_LABELS[part] ?? part);
};

export const worksInFields = (combo) => {
  const { key, modifiers } = parseCombo(combo);
  return modifiers.some((modifier) => modifier !== "Shift") || /^F\d+$/.test(key) || key === "Escape";
};

export const isTypingTarget = (target) =>
  Boolean(target?.closest?.("input, textarea, select, [contenteditable='true']"));

export const isPrintableKey = (event) =>
  event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
