import { useEffect } from "react";
import { useSelector } from "react-redux";
import { shortcuts } from "../app/shortcuts";
import { selectFocusPreferences } from "../features/settings/keymapSlice";
import { isPrintableKey } from "../../lib/keys";
import useShortcut from "./useShortcut";

const CONTROLS = "input, textarea, select, [contenteditable='true'], [role='dialog'], [role='menu'], [role='listbox'], [role='grid']";

export default function useSearchFocus(ref) {
  const { typeToSearch } = useSelector(selectFocusPreferences);

  useShortcut(shortcuts.focusSearch, () => {
    ref.current?.focus();
    ref.current?.select?.();
  });

  useEffect(() => {
    if (!typeToSearch) return undefined;
    const listener = (event) => {
      const field = ref.current;
      if (!field || event.defaultPrevented || event.key === " " || !isPrintableKey(event) || event.target.closest?.(CONTROLS)) return;
      field.focus();
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [ref, typeToSearch]);
}
