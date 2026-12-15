import { execFileSync } from "node:child_process";
import { join, relative } from "node:path";
import type { Manifest } from "@orderup/sync";
import { BACKEND_DIR, MANIFEST_FILE } from "./paths.ts";

const git = (args: string[]): string => execFileSync("git", ["-C", BACKEND_DIR, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

export const readManifestAt = (ref: string, dir: string): Manifest | undefined => {
  git(["rev-parse", "--verify", `${ref}^{commit}`]);
  const path = relative(BACKEND_DIR, join(dir, MANIFEST_FILE));
  try {
    return JSON.parse(git(["show", `${ref}:./${path}`])) as Manifest;
  } catch {
    return undefined;
  }
};
