import { useEffect, useLayoutEffect, useRef } from "react";
import { isTypingTarget, matchesCombo, worksInFields } from "../lib/keys";

export default function useShortcut(combos, handler, { enabled = true, inFields } = {}) {
  const handlerRef = useRef(handler);

  useLayoutEffect(() => {
    handlerRef.current = handler;
  });

  useEffect(() => {
    const list = [combos].flat().filter(Boolean);
    if (!enabled || !list.length) return undefined;
    const listener = (event) => {
      if (event.defaultPrevented) return;
      const combo = list.find((candidate) => matchesCombo(event, candidate));
      if (!combo) return;
      const allowedInField = typeof inFields === "function" ? inFields(event.target) : (inFields ?? worksInFields(combo));
      if (!allowedInField && isTypingTarget(event.target)) return;
      event.preventDefault();
      handlerRef.current(event, combo);
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [combos, enabled, inFields]);
}
