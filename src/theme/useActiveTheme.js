import { useMemo } from "react";
import { useSelector } from "react-redux";
import useMediaQuery from "../hooks/useMediaQuery";
import { selectThemePreference } from "../features/account/accountSlice";
import { resolveThemePreference } from "./themes";

export default function useActiveTheme() {
  const preference = useSelector(selectThemePreference);
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
  return useMemo(() => resolveThemePreference(preference, prefersDark), [preference, prefersDark]);
}
