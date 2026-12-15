import { useLayoutEffect } from "react";
import { useSelector } from "react-redux";
import { setActiveKeymap } from "../../../lib/keys";
import { selectKeymap } from "./keymapSlice";

export default function useKeymapSync() {
  const keymap = useSelector(selectKeymap);
  useLayoutEffect(() => setActiveKeymap(keymap), [keymap]);
}
