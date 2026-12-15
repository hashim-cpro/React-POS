import type { AppwriteProjectConfig, AppwriteTable } from "./appwriteTypes.ts";
import { needsUpdate, typeConflict } from "./columnDiff.ts";
import type { RemoteColumn, RemoteIndex, RemoteTable, SchemaApi } from "./schemaApi.ts";

export interface PushOptions {
  log: (message: string) => void;
  wait: boolean;
  pollMs: number;
  timeoutMs: number;
  sleep: (ms: number) => Promise<void>;
}

interface Status {
  key: string;
  status: string;
}

const AVAILABLE = "available";
const BROKEN = new Set(["failed", "stuck"]);

const sameSettings = (local: AppwriteTable, remote: RemoteTable): boolean =>
  local.name === remote.name &&
  local.enabled === remote.enabled &&
  local.rowSecurity === remote.rowSecurity &&
  JSON.stringify([...local.$permissions].sort()) === JSON.stringify([...remote.permissions].sort());

const waitUntilAvailable = async (label: string, keys: readonly string[], read: () => Promise<Status[]>, options: PushOptions): Promise<void> => {
  if (!options.wait || !keys.length) return;
  const deadline = Date.now() + options.timeoutMs;
  for (;;) {
    const statuses = (await read()).filter((entry) => keys.includes(entry.key));
    const broken = statuses.filter((entry) => BROKEN.has(entry.status));
    if (broken.length) throw new Error(`${label}: ${broken.map((entry) => `${entry.key} is ${entry.status}`).join(", ")}`);
    const ready = statuses.filter((entry) => entry.status === AVAILABLE).length;
    if (ready === keys.length) return;
    if (Date.now() > deadline) throw new Error(`${label}: timed out waiting for ${keys.length - ready} of ${keys.length} to become available`);
    await options.sleep(options.pollMs);
  }
};

const syncTable = async (api: SchemaApi, table: AppwriteTable, options: PushOptions): Promise<boolean> => {
  const remote = await api.findTable(table.databaseId, table.$id);
  if (!remote) {
    options.log(`create table ${table.$id}`);
    await api.createTable(table);
    return false;
  }
  if (!sameSettings(table, remote)) {
    options.log(`update table ${table.$id} settings`);
    await api.updateTable(table);
  }
  return true;
};

const syncColumns = async (api: SchemaApi, table: AppwriteTable, existed: boolean, options: PushOptions): Promise<string[]> => {
  const remote: RemoteColumn[] = existed ? await api.listColumns(table.databaseId, table.$id) : [];
  const conflicts: string[] = [];
  const touched: string[] = [];
  for (const column of table.columns) {
    const match = remote.find((candidate) => candidate.key === column.key);
    if (!match) {
      options.log(`create column ${table.$id}.${column.key}`);
      await api.createColumn(table.databaseId, table.$id, column);
      touched.push(column.key);
    } else if (typeConflict(column, match)) {
      conflicts.push(`${table.$id}.${column.key} is ${match.type} on the server, the schema says ${column.type}`);
    } else if (needsUpdate(column, match)) {
      options.log(`update column ${table.$id}.${column.key}`);
      await api.updateColumn(table.databaseId, table.$id, column);
      touched.push(column.key);
    }
  }
  remote
    .filter((candidate) => !table.columns.some((column) => column.key === candidate.key))
    .forEach((candidate) => options.log(`keep column ${table.$id}.${candidate.key}, it is not in the schema`));
  await waitUntilAvailable(`${table.$id} columns`, touched, () => api.listColumns(table.databaseId, table.$id), options);
  return conflicts;
};

const syncIndexes = async (api: SchemaApi, table: AppwriteTable, existed: boolean, options: PushOptions): Promise<string[]> => {
  const remote: RemoteIndex[] = existed ? await api.listIndexes(table.databaseId, table.$id) : [];
  const conflicts: string[] = [];
  const created: string[] = [];
  for (const index of table.indexes) {
    const match = remote.find((candidate) => candidate.key === index.key);
    if (!match) {
      options.log(`create index ${table.$id}.${index.key}`);
      await api.createIndex(table.databaseId, table.$id, index);
      created.push(index.key);
    } else if (match.type !== index.type || JSON.stringify(match.columns) !== JSON.stringify(index.columns)) {
      conflicts.push(`${table.$id}.${index.key} differs on the server; indexes are never replaced automatically`);
    }
  }
  await waitUntilAvailable(`${table.$id} indexes`, created, () => api.listIndexes(table.databaseId, table.$id), options);
  return conflicts;
};

export const pushSchema = async (api: SchemaApi, config: AppwriteProjectConfig, options: PushOptions): Promise<void> => {
  for (const team of config.teams) {
    if (!(await api.hasTeam(team.$id))) {
      options.log(`create team ${team.$id}`);
      await api.createTeam(team);
    }
  }
  for (const database of config.tablesDB) {
    if (!(await api.hasDatabase(database.$id))) {
      options.log(`create database ${database.$id}`);
      await api.createDatabase(database);
    }
  }
  const existed = new Map<string, boolean>();
  for (const table of config.tables) existed.set(table.$id, await syncTable(api, table, options));
  const columnConflicts: string[] = [];
  for (const table of config.tables) columnConflicts.push(...(await syncColumns(api, table, existed.get(table.$id) ?? false, options)));
  if (columnConflicts.length) throw new Error(`Column types cannot change in place:\n${columnConflicts.join("\n")}`);
  const indexConflicts: string[] = [];
  for (const table of config.tables) indexConflicts.push(...(await syncIndexes(api, table, existed.get(table.$id) ?? false, options)));
  if (indexConflicts.length) throw new Error(`Index conflicts:\n${indexConflicts.join("\n")}`);
};

const skip = async (): Promise<void> => undefined;

export const dryRun = (api: SchemaApi): SchemaApi => ({
  ...api,
  createTeam: skip,
  createDatabase: skip,
  createTable: skip,
  updateTable: skip,
  createColumn: skip,
  updateColumn: skip,
  createIndex: skip,
});
