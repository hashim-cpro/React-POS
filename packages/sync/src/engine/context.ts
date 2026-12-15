import type { Remote } from "../remote/types.ts";
import type { SqlStorage } from "../storage/types.ts";
import type { Catalog } from "./catalog.ts";
import type { RowStore } from "./rowStore.ts";

export interface Device {
  id: string;
  staffId?: string;
}

export interface EngineContext {
  catalog: Catalog;
  storage: SqlStorage;
  remote: Remote;
  rows: RowStore;
  device: Device;
  pageSize: number;
  now: () => string;
  createId: () => string;
  notify: (tables: Iterable<string>) => void;
  changed: (tables: Iterable<string>) => void;
}

export const REJECTIONS_TABLE = "_rejections";
