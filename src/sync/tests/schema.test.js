import { describe, expect, it } from "vitest";
import functions from "../../../backend/appwrite/functions.json";
import { TABLE_POLICIES } from "../../../backend/functions/gateway/src/policy.js";
import { syncedTables } from "../../store/syncedTables";
import { COLUMNS, CONFIG_TABLE, JSON_COLUMNS, RECORD_TABLE_IDS, RECORD_TABLES } from "../schema";

const TEXT_TYPES = ["varchar", "text", "mediumtext", "longtext"];
const gatewayEvents = functions.find((entry) => entry.$id === "gateway").events;
const SYNCED = [...RECORD_TABLE_IDS, CONFIG_TABLE];

describe("schema integrity", () => {
  it.each(SYNCED)("%s exists with a required storeId column", (table) => {
    expect(COLUMNS[table]).toBeDefined();
    expect(COLUMNS[table].storeId).toMatchObject({ required: true });
  });

  it.each(RECORD_TABLE_IDS)("%s names only columns that exist", (table) => {
    const { leftover, patchLocked = [], createLocked = [], fixed = {} } = RECORD_TABLES[table];
    [leftover, ...patchLocked, ...createLocked, ...Object.keys(fixed)].filter(Boolean).forEach((key) => expect(COLUMNS[table][key], `${table}.${key}`).toBeDefined());
  });

  it.each(RECORD_TABLE_IDS.filter((table) => RECORD_TABLES[table].leftover))("%s keeps extra fields in a text column", (table) => {
    expect(TEXT_TYPES).toContain(COLUMNS[table][RECORD_TABLES[table].leftover].type);
  });

  it("stores JSON columns as text", () => {
    RECORD_TABLE_IDS.forEach((table) =>
      JSON_COLUMNS.filter((key) => COLUMNS[table][key]).forEach((key) => expect(TEXT_TYPES, `${table}.${key}`).toContain(COLUMNS[table][key].type))
    );
  });

  it.each(SYNCED)("%s has an access policy and gateway events", (table) => {
    expect(TABLE_POLICIES[table]).toBeDefined();
    ["create", "update", "delete"].forEach((action) => expect(gatewayEvents).toContain(`databases.pos.tables.${table}.rows.*.${action}`));
  });

  it("maps every synced record table to a Redux field and nothing else", () => {
    expect(Object.keys(syncedTables).sort()).toEqual([...RECORD_TABLE_IDS].sort());
  });

  it("keeps server-owned counters out of client patches", () => {
    expect(RECORD_TABLES.products.patchLocked).toContain("quantity");
    expect(RECORD_TABLES.parties.patchLocked).toContain("balance");
    expect(RECORD_TABLES.sales.patchLocked).toEqual(expect.arrayContaining(["number", "payments", "due"]));
    expect(RECORD_TABLES.sales.createLocked).toContain("number");
  });
});
