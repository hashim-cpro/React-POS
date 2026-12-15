import type { Index, Manifest, Table } from "@orderup/sync";
import { FUNCTION_BUILD_DIR, FUNCTION_RUNTIME, FUNCTIONS, type FunctionDefinition } from "../functions/catalog.ts";
import type { AppwriteFunction, AppwriteIndex, AppwriteProjectConfig, AppwriteTable } from "./appwriteTypes.ts";
import { toAppwriteColumns } from "./columns.ts";
import { tablePermissions } from "./permissions.ts";
import { PROJECT } from "./project.ts";

const toAppwriteIndex = (index: Index): AppwriteIndex => ({
  key: index.name,
  type: index.unique ? "unique" : "key",
  columns: [...index.columns],
  orders: index.columns.map(() => "asc"),
});

const toAppwriteTable = (table: Table): AppwriteTable => ({
  $id: table.name,
  $permissions: tablePermissions(table),
  databaseId: PROJECT.databaseId,
  name: table.label,
  enabled: true,
  rowSecurity: true,
  columns: toAppwriteColumns(table.columns),
  indexes: table.indexes.map(toAppwriteIndex),
});

const toAppwriteFunction = (definition: FunctionDefinition, pathPrefix: string): AppwriteFunction => ({
  $id: definition.id,
  name: definition.name,
  enabled: true,
  logging: true,
  runtime: FUNCTION_RUNTIME,
  scopes: definition.scopes,
  events: definition.events,
  execute: definition.execute,
  schedule: "",
  timeout: definition.timeout,
  entrypoint: "index.js",
  commands: "",
  path: `${pathPrefix}${FUNCTION_BUILD_DIR}/${definition.id}`,
});

export const toAppwriteConfig = (manifest: Manifest, pathPrefix = "../"): AppwriteProjectConfig => ({
  projectId: PROJECT.id,
  projectName: PROJECT.name,
  endpoint: PROJECT.endpoint,
  tablesDB: [{ $id: PROJECT.databaseId, name: PROJECT.databaseName, enabled: true }],
  tables: manifest.tables.map(toAppwriteTable),
  teams: [{ $id: PROJECT.teamId, name: PROJECT.teamName }],
  functions: FUNCTIONS.map((definition) => toAppwriteFunction(definition, pathPrefix)),
});
