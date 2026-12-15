import { createContext, useContext } from "react";

export const ShellContext = createContext({
  openPalette: () => {},
  openShortcutSheet: () => {},
  openNavEditor: () => {},
  openLauncher: () => {},
});

export const useShell = () => useContext(ShellContext);
