import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type HubSettings, readSettings } from "./hub.ts";

const file = (folder: string) => join(folder, "settings.json");

export const loadSettings = async (folder: string): Promise<HubSettings> => {
  try {
    return readSettings(JSON.parse(await readFile(file(folder), "utf8")));
  } catch {
    return readSettings(undefined);
  }
};

export const saveSettings = async (folder: string, settings: unknown): Promise<HubSettings> => {
  const clean = readSettings(settings);
  await writeFile(file(folder), JSON.stringify(clean, null, 2));
  return clean;
};
