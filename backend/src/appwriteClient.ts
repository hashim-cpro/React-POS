import { Client, TablesDB, Teams } from "node-appwrite";
import type { BackendEnv } from "./env.ts";

export interface AppwriteServices {
  tables: TablesDB;
  teams: Teams;
}

export const createServices = (env: BackendEnv): AppwriteServices => {
  const client = new Client().setEndpoint(env.endpoint).setProject(env.projectId).setKey(env.apiKey).setSelfSigned(env.selfSigned);
  return { tables: new TablesDB(client), teams: new Teams(client) };
};

export const isNotFound = (error: unknown): boolean =>
  typeof error === "object" && error !== null && "code" in error && error.code === 404;
