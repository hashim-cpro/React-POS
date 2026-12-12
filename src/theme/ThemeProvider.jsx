import { useLayoutEffect } from "react";
import applyTheme from "./applyTheme";
import useActiveTheme from "./useActiveTheme";

export default function ThemeProvider({ children }) {
  const theme = useActiveTheme();
  useLayoutEffect(() => applyTheme(theme), [theme]);
  return children;
}
