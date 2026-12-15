import sqlite3InitModule, { type Database } from "@sqlite.org/sqlite-wasm";
import type { SqlRow } from "../storage/types.ts";
import { errorMessage } from "../util/errorMessage.ts";
import { runOnDatabase } from "./sqliteWasmDriver.ts";
import type { WorkerRequest, WorkerResponse } from "./workerProtocol.ts";

let database: Promise<Database> | undefined;

const open = async (filename: string, directory: string): Promise<Database> => {
  const sqlite3 = await sqlite3InitModule();
  const pool = await sqlite3.installOpfsSAHPoolVfs({ directory });
  return new pool.OpfsSAHPoolDb(filename);
};

const handle = async (request: WorkerRequest): Promise<SqlRow[]> => {
  if (request.type === "open") {
    database ??= open(request.filename, request.directory);
    await database;
    return [];
  }
  if (!database) throw new Error("The database is not open");
  const db = await database;
  if (request.type === "close") {
    db.close();
    database = undefined;
    return [];
  }
  return runOnDatabase(db, request.sql, request.params);
};

const reply = (response: WorkerResponse) => self.postMessage(response);

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id } = event.data;
  handle(event.data).then(
    (rows) => reply({ id, rows }),
    (error: unknown) => reply({ id, error: errorMessage(error) }),
  );
};
