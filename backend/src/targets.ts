import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { changeProblems, compose, type Manifest, type Variant } from "@orderup/sync";
import { defaultSchema } from "../schema/index.ts";
import { toAppwriteConfig } from "./appwriteConfig.ts";
import { APPWRITE_CONFIG_FILE, BACKEND_DIR, MANIFEST_FILE } from "./paths.ts";

export interface Target {
  label: string;
  dir: string;
  manifest: Manifest;
  files: Record<string, string>;
}

export const serialize = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;

export const buildTarget = (dir: string, variant?: Variant): Target => {
  const manifest = compose(defaultSchema, variant);
  return {
    label: variant ? `client ${variant.name}` : "default schema",
    dir,
    manifest,
    files: { [MANIFEST_FILE]: serialize(manifest), [APPWRITE_CONFIG_FILE]: serialize(toAppwriteConfig(manifest, `${relative(dir, BACKEND_DIR)}/`)) },
  };
};

export const driftProblems = (target: Target): string[] =>
  Object.entries(target.files)
    .filter(([file, content]) => {
      const path = join(target.dir, file);
      return !existsSync(path) || readFileSync(path, "utf8") !== content;
    })
    .map(([file]) => `${target.label}: ${file} is out of date, run npm run generate -w @orderup/backend`);

export const evolutionProblems = (target: Target, previous: Manifest | undefined): string[] =>
  previous ? changeProblems(previous, target.manifest).map((problem) => `${target.label}: ${problem}`) : [];

export const writeTarget = (target: Target): void => {
  mkdirSync(target.dir, { recursive: true });
  Object.entries(target.files).forEach(([file, content]) => writeFileSync(join(target.dir, file), content));
};
