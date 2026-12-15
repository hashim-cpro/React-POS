import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { APPEARANCE_STORAGE_KEY, DEFAULT_APPEARANCE } from "./appearance.js";
import applyAppearance from "./applyAppearance.js";
import { resolveThemes, themeStylesheet } from "./themeStyles.js";

const PRESETS_DIR = fileURLToPath(new URL("./presets", import.meta.url));

const readPresets = () =>
  readdirSync(PRESETS_DIR)
    .filter((file) => file.endsWith(".json"))
    .map((file) => [file, JSON.parse(readFileSync(join(PRESETS_DIR, file), "utf8"))]);

const bootScript = () => {
  const saved = `JSON.parse(localStorage.getItem(${JSON.stringify(APPEARANCE_STORAGE_KEY)}) || "{}")`;
  return `try{(${applyAppearance})(Object.assign(${JSON.stringify(DEFAULT_APPEARANCE)},${saved}),document.documentElement)}catch(e){}`;
};

export default function themePlugin() {
  return {
    name: "orderup-themes",
    transformIndexHtml: () => [
      { tag: "style", attrs: { "data-themes": "" }, children: themeStylesheet(resolveThemes(readPresets())), injectTo: "head-prepend" },
      { tag: "script", children: bootScript(), injectTo: "head" },
    ],
    handleHotUpdate: ({ file, server }) => {
      if (file.startsWith(PRESETS_DIR)) server.ws.send({ type: "full-reload" });
    },
  };
}
