import type { Manifest, Row } from "../manifest/index.ts";
import type { Remote } from "../remote/types.ts";
import type { SqlStorage } from "../storage/types.ts";
import type { RetryOptions } from "./backoff.ts";
import type { Device } from "./context.ts";
import type { Rejection } from "./rejections.ts";
import type { RowsOptions } from "./rowStore.ts";
import type { SyncStatus } from "./status.ts";
import type { DocumentInput } from "./writes.ts";

export interface EngineOptions {
  manifest: Manifest;
  storage: SqlStorage;
  remote: Remote;
  device: Device;
  now?: () => string;
  createId?: () => string;
  pageSize?: number;
  pollIntervalMs?: number;
  retry?: RetryOptions;
}

export interface Engine {
  start(): Promise<void>;
  stop(): Promise<void>;
  query<T = Row>(sql: string, params?: readonly unknown[]): Promise<T[]>;
  rows(table: string, options?: RowsOptions): Promise<Row[]>;
  get(table: string, id: string): Promise<Row | undefined>;
  insert(table: string, row: Row): Promise<Row>;
  seed(table: string, rows: readonly Row[]): Promise<number>;
  update(table: string, id: string, patch: Row): Promise<Row>;
  remove(table: string, id: string): Promise<void>;
  restore(table: string, id: string): Promise<void>;
  postDocument(input: DocumentInput): Promise<Row>;
  subscribe(tables: readonly string[], listener: () => void): () => void;
  status(): SyncStatus;
  onStatus(listener: (status: SyncStatus) => void): () => void;
  rejections(): Promise<Rejection[]>;
  dismissRejection(id: string): Promise<void>;
  syncNow(): Promise<void>;
}
