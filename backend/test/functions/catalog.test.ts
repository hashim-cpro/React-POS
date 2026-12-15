import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FUNCTIONS } from "../../functions/catalog.ts";
import { BACKEND_DIR, GENERATED_DIR } from "../../src/paths.ts";

const webConfig = readFileSync(join(BACKEND_DIR, "..", "apps", "web", "src", "engine", "backend", "appwrite.js"), "utf8");
const generated = JSON.parse(readFileSync(join(GENERATED_DIR, "appwrite.config.json"), "utf8")) as { functions: { $id: string; path: string }[] };

describe("function catalog", () => {
  it("has an entry file for every function", () => {
    FUNCTIONS.forEach(({ id }) => expect(existsSync(join(BACKEND_DIR, "functions", id, "main.ts"))).toBe(true));
  });

  it("deploys every function from its build folder", () => {
    expect(generated.functions.map((fn) => [fn.$id, fn.path])).toEqual(FUNCTIONS.map(({ id }) => [id, `../dist/functions/${id}`]));
  });

  it("names the functions the web app calls", () => {
    ["post-document", "register-device"].forEach((id) => {
      expect(FUNCTIONS.map((fn) => fn.id)).toContain(id);
      expect(webConfig).toContain(`"${id}"`);
    });
  });
});
