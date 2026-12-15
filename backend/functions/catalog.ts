import { PROJECT } from "../src/project.ts";

export interface FunctionDefinition {
  id: string;
  name: string;
  scopes: string[];
  events: string[];
  execute: string[];
  timeout: number;
}

const ROW_SCOPES = ["rows.read", "rows.write", "tables.read"];

const rowEvents = (action: string) => `databases.${PROJECT.databaseId}.tables.*.rows.*.${action}`;

export const FUNCTIONS: readonly FunctionDefinition[] = [
  { id: "post-document", name: "Post document", scopes: ROW_SCOPES, events: [], execute: ["users"], timeout: 30 },
  { id: "register-device", name: "Register device", scopes: ROW_SCOPES, events: [], execute: ["users"], timeout: 15 },
  { id: "audit", name: "Audit", scopes: ROW_SCOPES, events: ["create", "update", "delete"].map(rowEvents), execute: [], timeout: 15 },
];

export const FUNCTION_RUNTIME = "node-22";

export const FUNCTION_BUILD_DIR = "dist/functions";
