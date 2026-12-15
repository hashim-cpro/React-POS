import { useContext } from "react";
import { createPortal } from "react-dom";
import { TopBarSlotContext } from "./TopBarSlotContext";
import useShellBreakpoint from "./useShellBreakpoint";

export default function TopBarActions({ from, children }) {
  const slot = useContext(TopBarSlotContext);
  const roomy = useShellBreakpoint(from);
  if (from && !roomy) return children;
  return slot ? createPortal(children, slot) : null;
}
