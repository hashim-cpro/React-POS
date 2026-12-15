const platform = typeof navigator === "undefined" ? "" : (navigator.userAgentData?.platform ?? navigator.platform);

export const isMac = /mac|iphone|ipad/i.test(platform);

const MODIFIER_FLAGS = { Mod: isMac ? "metaKey" : "ctrlKey", Ctrl: "ctrlKey", Alt: "altKey", Shift: "shiftKey" };
const EXCLUSIVE_FLAGS = ["metaKey", "ctrlKey", "altKey"];
const MODIFIER_KEYS = new Set(["Control", "Meta", "Alt", "AltGraph", "Shift", "CapsLock", "Fn", "OS"]);
const PHYSICAL_CODE = /^(Key[A-Z]|Digit[0-9])$/;

const KEY_LABELS = {
  Mod: isMac ? "⌘" : "Ctrl",
  Ctrl: isMac ? "⌃" : "Ctrl",
  Alt: isMac ? "⌥" : "Alt",
  Shift: isMac ? "⇧" : "Shift",
  Enter: "↵",
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
  Escape: "Esc",
  Delete: "Delete",
  PageUp: "PgUp",
  PageDown: "PgDn",
  Backspace: "⌫",
  "-": "−",
};

const BROWSER_RESERVED = ["Mod T", "Mod W", "Mod N", "Mod Tab", "Ctrl Tab", "Alt F4", "F12"];
const ALWAYS_RESERVED = ["Mod T", "Mod W", "Mod N", "Mod Tab", "Ctrl Tab", "Alt F4"];

const defaultBindings = {};
let activeKeymap = {};

export const setActiveKeymap = (keymap) => {
  activeKeymap = keymap;
};

export const defineShortcuts = (bindings) => {
  Object.assign(defaultBindings, bindings);
  return Object.fromEntries(Object.keys(bindings).map((id) => [id, id]));
};

export const isShortcutId = (value) => typeof value === "string" && Object.hasOwn(defaultBindings, value);

export const bindingCombos = (binding) => [binding].flat().filter(Boolean);

export const resolveCombos = (token, keymap = activeKeymap) =>
  isShortcutId(token) ? bindingCombos(keymap[token] ?? defaultBindings[token]) : bindingCombos(token);

export const parseCombo = (combo) => {
  const parts = combo.split(" ");
  return { key: parts.at(-1), modifiers: parts.slice(0, -1) };
};

const physicalCode = (key) => {
  if (/^[A-Z]$/.test(key)) return `Key${key}`;
  if (/^[0-9]$/.test(key)) return `Digit${key}`;
  return null;
};

const eventKey = (event) => (event.key === " " ? "space" : event.key.toLowerCase());

export const matchesCombo = (event, combo) => {
  if (isShortcutId(combo)) return resolveCombos(combo).some((resolved) => matchesCombo(event, resolved));
  if (!event.key) return false;
  const { key, modifiers } = parseCombo(combo);
  const wanted = new Set(modifiers.map((modifier) => MODIFIER_FLAGS[modifier]));
  const modifiersMatch =
    EXCLUSIVE_FLAGS.every((flag) => event[flag] === wanted.has(flag)) && (!wanted.has("shiftKey") || event.shiftKey);
  const code = modifiers.length > 0 && physicalCode(key);
  return modifiersMatch && (code ? event.code === code : eventKey(event) === key.toLowerCase());
};

export const comboLabels = (combo) => {
  if (isShortcutId(combo)) return resolveCombos(combo).slice(0, 1).flatMap(comboLabels);
  const { key, modifiers } = parseCombo(combo);
  return [...modifiers, key].map((part) => KEY_LABELS[part] ?? part);
};

export const comboText = (combo) => comboLabels(combo).join(" ");

export const worksInFields = (combo) => {
  if (isShortcutId(combo)) return resolveCombos(combo).some(worksInFields);
  const { key, modifiers } = parseCombo(combo);
  return modifiers.some((modifier) => modifier !== "Shift") || /^F\d+$/.test(key) || key === "Escape";
};

const keyName = (event) => {
  if (PHYSICAL_CODE.test(event.code)) return event.code.replace(/^Key|^Digit/, "");
  if (event.key === " ") return "Space";
  return event.key.length === 1 ? event.key.toUpperCase() : event.key;
};

export const comboFromEvent = (event) => {
  if (!event.key || MODIFIER_KEYS.has(event.key)) return null;
  const key = keyName(event);
  const symbol = key.length === 1 && !/[A-Z0-9]/.test(key);
  const modifiers = [
    (isMac ? event.metaKey : event.ctrlKey) && "Mod",
    isMac && event.ctrlKey && "Ctrl",
    event.altKey && "Alt",
    event.shiftKey && !symbol && "Shift",
  ].filter(Boolean);
  return [...modifiers, key].join(" ");
};

export const isReservedCombo = (combo, preset) => (preset === "kiosk" ? ALWAYS_RESERVED : BROWSER_RESERVED).includes(combo);

export const isTypingTarget = (target) =>
  Boolean(target?.closest?.("input:not([type='checkbox']):not([type='radio']):not([type='range']), textarea, select, [contenteditable='true']"));

export const isPrintableKey = (event) =>
  event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
