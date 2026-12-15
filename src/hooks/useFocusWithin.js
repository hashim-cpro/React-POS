import { useEffect, useState } from "react";

export default function useFocusWithin(ref) {
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const update = () => setFocused(element.contains(document.activeElement));
    const updateLater = () => setTimeout(update);
    element.addEventListener("focusin", update);
    element.addEventListener("focusout", updateLater);
    return () => {
      element.removeEventListener("focusin", update);
      element.removeEventListener("focusout", updateLater);
    };
  }, [ref]);

  return focused;
}
