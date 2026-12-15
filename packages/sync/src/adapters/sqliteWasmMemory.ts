import sqlite3InitModule from "@sqlite.org/sqlite-wasm";
import { createSqlStorage } from "../storage/createSqlStorage.ts";
import type { SqlStorage } from "../storage/types.ts";
import { databaseDriver } from "./sqliteWasmDriver.ts";

let sqlite: ReturnType<typeof sqlite3InitModule> | undefined;

export const sqliteWasmMemory = (): SqlStorage =>
  createSqlStorage(async () => {
    const module = await (sqlite ??= sqlite3InitModule());
    return databaseDriver(new module.oo1.DB(":memory:", "c"));
  });
