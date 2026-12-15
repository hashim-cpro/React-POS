import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { Variant } from "@orderup/sync";
import { CLIENTS_DIR } from "./paths.ts";

const CLIENT_NAME = /^[a-z0-9][a-z0-9-]*$/;

export const clientNames = (): string[] =>
  readdirSync(CLIENTS_DIR)
    .filter((file) => file.endsWith(".ts"))
    .map((file) => file.slice(0, -".ts".length))
    .sort();

export const loadVariant = async (name: string): Promise<Variant> => {
  if (!CLIENT_NAME.test(name)) throw new Error(`Client names are kebab-case: ${name}`);
  if (!clientNames().includes(name)) throw new Error(`No client variant at clients/${name}.ts`);
  const module: { default: Variant } = await import(join(CLIENTS_DIR, `${name}.ts`));
  return module.default;
};
