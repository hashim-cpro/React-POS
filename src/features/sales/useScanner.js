import { useEffect, useLayoutEffect, useRef } from "react";
import setFieldValue from "./setFieldValue";

const SCAN_GAP_MS = 30;
const SCAN_MIN_LENGTH = 6;
const TERMINATORS = ["Enter", "Tab"];
const FRESH = { code: "", last: -Infinity };

const isCharacter = (event) => event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;

const caretOf = (field) => {
  try {
    return field.selectionEnd ?? field.value.length;
  } catch {
    return field.value.length;
  }
};

const removeTyped = (code) => {
  const field = document.activeElement;
  if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) return;
  const caret = caretOf(field);
  const start = caret - code.length;
  if (start < 0 || field.value.slice(start, caret) !== code) return;
  setFieldValue(field, field.value.slice(0, start) + field.value.slice(caret));
};

export default function useScanner(onScan, enabled = true) {
  const handlerRef = useRef(onScan);

  useLayoutEffect(() => {
    handlerRef.current = onScan;
  });

  useEffect(() => {
    if (!enabled) return undefined;
    let burst = FRESH;
    const listener = (event) => {
      const continuing = event.timeStamp - burst.last < SCAN_GAP_MS;
      if (TERMINATORS.includes(event.key) && continuing && burst.code.length >= SCAN_MIN_LENGTH) {
        event.preventDefault();
        event.stopImmediatePropagation();
        const { code } = burst;
        burst = FRESH;
        removeTyped(code);
        handlerRef.current(code);
        return;
      }
      if (!isCharacter(event)) {
        burst = FRESH;
        return;
      }
      if (continuing) event.stopImmediatePropagation();
      burst = { code: continuing ? burst.code + event.key : event.key, last: event.timeStamp };
    };
    window.addEventListener("keydown", listener, true);
    return () => window.removeEventListener("keydown", listener, true);
  }, [enabled]);
}
