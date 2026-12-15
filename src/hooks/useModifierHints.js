import { useEffect } from "react";

export default function useModifierHints() {
  useEffect(() => {
    const root = document.documentElement;
    const show = (event) => {
      if (event.key && event.key !== "Unidentified") root.dataset.keyboard = "";
      if (event.key === "Alt") root.dataset.keys = "";
    };
    const hide = () => delete root.dataset.keys;
    const hideOnRelease = (event) => event.key === "Alt" && hide();
    window.addEventListener("keydown", show);
    window.addEventListener("keyup", hideOnRelease);
    window.addEventListener("blur", hide);
    return () => {
      window.removeEventListener("keydown", show);
      window.removeEventListener("keyup", hideOnRelease);
      window.removeEventListener("blur", hide);
    };
  }, []);
}
