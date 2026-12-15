import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(import.meta.dirname, "..", "..");

const sourceFiles = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? sourceFiles(path) : /\.(js|jsx)$/.test(name) ? [path] : [];
  });

const variablesIn = (text) => new Set(text.match(/VITE_[A-Z_]+/g) ?? []);

describe("sample.env", () => {
  it("lists exactly the settings the web app reads", () => {
    const used = new Set(sourceFiles(SRC).flatMap((file) => [...variablesIn(readFileSync(file, "utf8"))]));
    const listed = variablesIn(readFileSync(join(SRC, "..", "sample.env"), "utf8"));
    expect([...listed].sort()).toEqual([...used].sort());
  });
});
