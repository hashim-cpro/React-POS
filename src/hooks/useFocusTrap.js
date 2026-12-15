import { useEffect } from "react";

const FOCUSABLE = "input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])";
const AUTOFOCUS = "[data-autofocus]";
const FIRST_FIELD = "input:not([disabled]):not([type='hidden']), select:not([disabled]), textarea:not([disabled])";

export default function useFocusTrap(ref) {
  useEffect(() => {
    const container = ref.current;
    const opener = document.activeElement;
    (container.querySelector(AUTOFOCUS) ?? container.querySelector(FIRST_FIELD) ?? container.querySelector(FOCUSABLE) ?? container).focus();

    const keepInside = (event) => {
      if (event.key !== "Tab") return;
      const focusable = [...container.querySelectorAll(FOCUSABLE)];
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    container.addEventListener("keydown", keepInside);
    return () => {
      container.removeEventListener("keydown", keepInside);
      opener?.focus?.();
    };
  }, [ref]);
}
