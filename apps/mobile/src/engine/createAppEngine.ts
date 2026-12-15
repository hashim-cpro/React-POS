import type { Client } from "appwrite";
import type { SQLiteDatabase } from "expo-sqlite";
import manifest from "@orderup/backend/manifest";
import { systemRows } from "@orderup/backend/seed/system";
import { seedSystemRows } from "@orderup/books";
import { createEngine, type Engine, type Manifest } from "@orderup/sync";
import { createAppwriteRemote } from "@orderup/sync/adapters/appwriteRemote";
import { expoSqlite } from "@orderup/sync/adapters/expoSqlite";
import type { SignedInUser } from "../session/user.ts";
import { DATABASE_ID, POST_DOCUMENT_FUNCTION_ID } from "./appwrite.ts";
import { createOfflineRemote } from "@orderup/sync/adapters/gatedRemote";
import { startSession } from "./startSession.ts";

export interface EngineSetup {
  db: SQLiteDatabase;
  deviceId: string;
  client: Client | null;
  user: SignedInUser | null;
}

export const createAppEngine = ({ db, deviceId, client, user }: EngineSetup): Engine =>
  createEngine({
    manifest: manifest as Manifest,
    storage: expoSqlite(db),
    remote: client ? createAppwriteRemote({ client, databaseId: DATABASE_ID, postDocumentFunctionId: POST_DOCUMENT_FUNCTION_ID }) : createOfflineRemote("Set the server address and project in Sync to start syncing"),
    device: { id: deviceId, ...(user ? { staffId: user.id } : {}) },
  });

export const bootEngine = async (engine: Engine, { client, user, deviceId }: EngineSetup): Promise<void> => {
  await engine.start();
  await seedSystemRows(engine, systemRows());
  if (client && user) void startSession(engine, client, user, deviceId).catch((error: unknown) => console.warn("Sign-in setup will be retried at next start", error));
};
