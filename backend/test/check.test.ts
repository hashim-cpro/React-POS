import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { column, type Manifest, type Table } from "@orderup/sync";
import { APPWRITE_CONFIG_FILE, GENERATED_DIR, MANIFEST_FILE } from "../src/paths.ts";
import { buildTarget, driftProblems, evolutionProblems, writeTarget } from "../src/targets.ts";

const directories: string[] = [];
const temporaryDir = () => {
  const dir = mkdtempSync(join(tmpdir(), "orderup-generate-"));
  directories.push(dir);
  return dir;
};

afterEach(() => directories.splice(0).forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const changeTable = (manifest: Manifest, name: string, change: (table: Table) => Table, version = manifest.version + 1): Manifest => ({
  ...manifest,
  version,
  tables: manifest.tables.map((table) => (table.name === name ? change(table) : table)),
});

describe("generated files", () => {
  it("are committed and up to date", () => {
    const target = buildTarget(GENERATED_DIR);
    expect(driftProblems(target)).toEqual([]);
    expect(JSON.parse(readFileSync(join(GENERATED_DIR, MANIFEST_FILE), "utf8"))).toEqual(target.manifest);
  });

  it("report drift when a file is stale or missing", () => {
    const dir = temporaryDir();
    const target = buildTarget(dir);
    expect(driftProblems(target)).toHaveLength(2);
    writeTarget(target);
    expect(driftProblems(target)).toEqual([]);
    writeFileSync(join(dir, APPWRITE_CONFIG_FILE), "{}\n");
    expect(driftProblems(target)).toEqual([`default schema: ${APPWRITE_CONFIG_FILE} is out of date, run npm run generate -w @orderup/backend`]);
  });
});

describe("schema evolution", () => {
  const target = buildTarget(temporaryDir());
  const previous = target.manifest;

  it("accepts an unchanged schema and a first generation", () => {
    expect(evolutionProblems(target, previous)).toEqual([]);
    expect(evolutionProblems(target, undefined)).toEqual([]);
  });

  it("rejects a removed table", () => {
    const next = { ...previous, version: previous.version + 1, tables: previous.tables.filter((table) => table.name !== "brands") };
    expect(evolutionProblems({ ...target, manifest: next }, previous).join("\n")).toContain("brands: tables are never removed");
  });

  it("rejects a removed column", () => {
    const next = changeTable(previous, "items", (table) => ({ ...table, columns: table.columns.filter((entry) => entry.name !== "shelf") }));
    expect(evolutionProblems({ ...target, manifest: next }, previous).join("\n")).toContain("items.shelf: columns are never removed");
  });

  it("rejects a changed column type", () => {
    const next = changeTable(previous, "items", (table) => ({
      ...table,
      columns: table.columns.map((entry) => (entry.name === "shelf" ? { ...entry, type: "integer" as const } : entry)),
    }));
    expect(evolutionProblems({ ...target, manifest: next }, previous).join("\n")).toContain("items.shelf: column types never change");
  });

  it("rejects a new required column without a default", () => {
    const next = changeTable(previous, "items", (table) => ({ ...table, columns: [...table.columns, column.text("colour", { required: true })] }));
    expect(evolutionProblems({ ...target, manifest: next }, previous).join("\n")).toContain("items.colour: a column added to an existing table must be optional");
  });

  it("rejects a change that keeps the version", () => {
    const next = changeTable(previous, "items", (table) => ({ ...table, columns: [...table.columns, column.text("colour")] }), previous.version);
    expect(evolutionProblems({ ...target, manifest: next }, previous)).toEqual(["default schema: the schema changed, so the manifest version must rise"]);
  });

  it("accepts an additive change with a higher version", () => {
    const next = changeTable(previous, "items", (table) => ({ ...table, columns: [...table.columns, column.text("colour")] }));
    expect(evolutionProblems({ ...target, manifest: next }, previous)).toEqual([]);
  });
});
