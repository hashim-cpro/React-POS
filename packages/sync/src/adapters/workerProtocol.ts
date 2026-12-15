import type { SqlRow, SqlValue } from "../storage/types.ts";

export type WorkerRequest =
  | { id: number; type: "open"; filename: string; directory: string }
  | { id: number; type: "run"; sql: string; params: SqlValue[] }
  | { id: number; type: "close" };

export type WorkerResponse = { id: number; rows: SqlRow[] } | { id: number; error: string };
