import { useEffect } from "react";
import { isPrintableKey } from "../lib/keys";

const CONTROLS = "input, textarea, select, button, a, [contenteditable='true'], [role='dialog']";

export default function useSearchFocus(ref) {
  useEffect(() => {
    const listener = (event) => {
      const field = ref.current;
      if (!field || event.defaultPrevented || !isPrintableKey(event) || event.target.closest?.(CONTROLS)) return;
      if (event.key === "/") event.preventDefault();
      field.focus();
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [ref]);
}
