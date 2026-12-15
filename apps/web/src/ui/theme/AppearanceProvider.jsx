import { useEffect, useLayoutEffect } from "react";
import { useSelector } from "react-redux";
import { selectAppearance } from "../features/settings/appearanceSlice";
import { setMotionSpeed } from "../../lib/motion";
import { saveAppearance } from "./appearance";
import applyAppearance from "./applyAppearance";

const DEVICE_QUERIES = ["(prefers-color-scheme: dark)", "(pointer: coarse)", "(prefers-reduced-motion: reduce)"];

export default function AppearanceProvider({ children }) {
  const appearance = useSelector(selectAppearance);

  useLayoutEffect(() => {
    applyAppearance(appearance, document.documentElement);
    saveAppearance(appearance);
    setMotionSpeed(appearance.speed);
  }, [appearance]);

  useEffect(() => {
    const reapply = () => applyAppearance(appearance, document.documentElement);
    const queries = DEVICE_QUERIES.map((query) => window.matchMedia(query));
    queries.forEach((query) => query.addEventListener("change", reapply));
    return () => queries.forEach((query) => query.removeEventListener("change", reapply));
  }, [appearance]);

  return children;
}
