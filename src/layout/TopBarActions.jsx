import { useContext } from "react";
import { createPortal } from "react-dom";
import { TopBarSlotContext } from "./TopBarSlotContext";

export default function TopBarActions({ children }) {
  const slot = useContext(TopBarSlotContext);
  return slot ? createPortal(children, slot) : null;
}
