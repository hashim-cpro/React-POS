import manifest from "@orderup/backend/manifest";
import { createEngine } from "@orderup/sync";
import { createAppwriteRemote } from "@orderup/sync/adapters/appwriteRemote";
import { sqliteWasmOpfs } from "@orderup/sync/adapters/sqliteWasmOpfs";
import SqliteWorker from "@orderup/sync/adapters/sqliteWasmWorker?worker";
import { appwriteConfig, client } from "../services/appwrite";
import { deviceId } from "./device";

export const engine = createEngine({
  manifest,
  storage: sqliteWasmOpfs({ createWorker: () => new SqliteWorker(), filename: "/orderup.sqlite3", directory: "/orderup" }),
  remote: createAppwriteRemote({ client, databaseId: appwriteConfig.databaseId, postDocumentFunctionId: appwriteConfig.postDocumentFunctionId }),
  device: { id: deviceId() },
});
