import { useEffect } from "react";

export default function useAutoFocus(ref, enabled = true) {
  useEffect(() => {
    if (enabled && window.matchMedia("(pointer: fine)").matches) ref.current?.focus();
  }, [ref, enabled]);
}
