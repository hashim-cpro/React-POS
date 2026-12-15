import { describe, expect, it } from "vitest";
import { compose } from "@orderup/sync";
import { defaultSchema } from "../schema/index.ts";
import { toAppwriteConfig } from "../src/appwriteConfig.ts";
import { PROJECT, SAFE_INTEGER_RANGE } from "../src/project.ts";

const manifest = compose(defaultSchema);
const config = toAppwriteConfig(manifest);
const appwriteTable = (name: string) => {
  const table = config.tables.find((candidate) => candidate.$id === name);
  if (!table) throw new Error(`missing ${name}`);
  return table;
};
const appwriteColumn = (tableName: string, key: string) => {
  const column = appwriteTable(tableName).columns.find((candidate) => candidate.key === key);
  if (!column) throw new Error(`missing ${tableName}.${key}`);
  return column;
};

describe("Appwrite config", () => {
  it("declares one database, the business team and every manifest table", () => {
    expect(config.tablesDB).toEqual([{ $id: PROJECT.databaseId, name: PROJECT.databaseName, enabled: true }]);
    expect(config.teams).toEqual([{ $id: PROJECT.teamId, name: PROJECT.teamName }]);
    expect(config.tables.map((table) => table.$id)).toEqual(manifest.tables.map((table) => table.name));
    expect(config.tables.every((table) => table.databaseId === PROJECT.databaseId && table.rowSecurity)).toBe(true);
  });

  it("turns every column except id into an Appwrite column with the same key", () => {
    manifest.tables.forEach((table) => {
      expect(appwriteTable(table.name).columns.map((column) => column.key)).toEqual(
        table.columns.filter((column) => column.name !== "id").map((column) => column.name),
      );
    });
  });

  it("keeps device timestamps as real columns", () => {
    expect(appwriteColumn("items", "createdAt")).toMatchObject({ type: "datetime", required: true });
    expect(appwriteColumn("items", "updatedAt")).toMatchObject({ type: "datetime", required: true });
  });

  it("copies every index", () => {
    manifest.tables.forEach((table) => {
      expect(appwriteTable(table.name).indexes).toEqual(
        table.indexes.map((index) => ({
          key: index.name,
          type: index.unique ? "unique" : "key",
          columns: index.columns,
          orders: index.columns.map(() => "asc"),
        })),
      );
    });
  });

  it("maps each column type", () => {
    expect(appwriteColumn("parties", "name")).toEqual({ key: "name", type: "varchar", required: true, array: false, size: 120, default: null });
    expect(appwriteColumn("sales", "partyId")).toMatchObject({ type: "varchar", size: 36 });
    expect(appwriteColumn("sales", "date")).toMatchObject({ type: "varchar", size: 10, required: true });
    expect(appwriteColumn("devices", "lastSeenAt")).toMatchObject({ type: "datetime" });
    expect(appwriteColumn("items", "trackStock")).toMatchObject({ type: "boolean", default: true });
    expect(appwriteColumn("tax_rates", "basisPoints")).toMatchObject({ type: "integer", required: true });
  });

  it("gives enums their elements", () => {
    manifest.tables.forEach((table) =>
      table.columns
        .filter((column) => column.type === "enum")
        .forEach((column) => expect(appwriteColumn(table.name, column.name)).toMatchObject({ type: "string", format: "enum", elements: column.values })),
    );
  });

  it("stores money and quantities as 64-bit safe integers", () => {
    const amounts = manifest.tables.flatMap((table) =>
      table.columns.filter((column) => column.type === "money" || column.type === "quantity").map((column) => appwriteColumn(table.name, column.name)),
    );
    expect(amounts.length).toBeGreaterThan(0);
    amounts.forEach((column) => expect(column).toMatchObject({ type: "integer", ...SAFE_INTEGER_RANGE }));
  });

  it("makes required columns with a default optional, since Appwrite refuses defaults on required columns", () => {
    expect(appwriteColumn("sales", "status")).toMatchObject({ required: false, default: "draft" });
    expect(appwriteColumn("sales", "total")).toMatchObject({ required: false, default: 0 });
  });

  it("lets the team read everything and write only what devices own", () => {
    expect(appwriteTable("vouchers").$permissions).toEqual(['read("team:business")']);
    expect(appwriteTable("sales").$permissions).toEqual(['read("team:business")']);
    expect(appwriteTable("parties").$permissions).toEqual(['read("team:business")', 'create("team:business")', 'update("team:business")']);
    expect(appwriteTable("accounts").$permissions).toContain('update("team:business/munshi")');
    expect(appwriteTable("accounts").$permissions).not.toContain('update("team:business")');
    expect(appwriteTable("staff").$permissions).toContain('update("team:business/owner")');
    expect(appwriteTable("staff").$permissions).not.toContain('update("team:business/cashier")');
  });
});
