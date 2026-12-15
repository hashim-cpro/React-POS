import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { selectKeymap } from "../features/settings/keymapSlice";
import { isTypingTarget, matchesCombo, resolveCombos, worksInFields } from "../../lib/keys";

const registrations = [];

const allowedHere = (event, combo, inFields) => {
  if (!isTypingTarget(event.target)) return true;
  return typeof inFields === "function" ? inFields(event.target) : (inFields ?? worksInFields(combo));
};

const dispatchShortcut = (event) => {
  if (event.defaultPrevented || event.isComposing) return;
  for (const registration of [...registrations].reverse()) {
    const { tokens, keymap, enabled, inFields, handler } = registration.current;
    if (!enabled) continue;
    for (const token of tokens) {
      const combo = resolveCombos(token, keymap).find((candidate) => matchesCombo(event, candidate));
      if (combo && allowedHere(event, combo, inFields)) {
        event.preventDefault();
        handler(event, token);
        return;
      }
    }
  }
};

const register = (registration) => {
  if (!registrations.length) document.addEventListener("keydown", dispatchShortcut);
  registrations.push(registration);
  return () => {
    registrations.splice(registrations.indexOf(registration), 1);
    if (!registrations.length) document.removeEventListener("keydown", dispatchShortcut);
  };
};

export default function useShortcut(combos, handler, { enabled = true, inFields } = {}) {
  const keymap = useSelector(selectKeymap);
  const registration = useRef(null);

  useLayoutEffect(() => {
    registration.current = { tokens: [combos].flat().filter(Boolean), keymap, enabled, inFields, handler };
  });

  useEffect(() => register(registration), []);
}

export function useShortcutMatcher() {
  const keymap = useSelector(selectKeymap);
  return useCallback((event, token) => resolveCombos(token, keymap).some((combo) => matchesCombo(event, combo)), [keymap]);
}
