import { useLayoutEffect } from "react";
import { useSelector } from "react-redux";
import { selectThemePreference } from "../features/account/accountSlice";
import useMediaQuery from "../hooks/useMediaQuery";
import applyTheme from "./applyTheme";
import { resolveThemePreference } from "./themes";

export default function ThemeProvider({ children }) {
  const preference = useSelector(selectThemePreference);
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");

  useLayoutEffect(() => applyTheme(resolveThemePreference(preference, prefersDark)), [preference, prefersDark]);

  return children;
}
