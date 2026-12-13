import { useCallback, useRef, useState } from "react";
import { shortcuts } from "../app/shortcuts";
import useClickOutside from "../hooks/useClickOutside";
import useShortcut from "../hooks/useShortcut";

export default function usePopover() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((current) => !current), []);
  useClickOutside(containerRef, close, open);
  useShortcut(shortcuts.close, close, { enabled: open });
  return { open, close, toggle, containerRef };
}
