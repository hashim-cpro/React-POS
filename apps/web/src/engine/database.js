import manifest from "@orderup/backend/manifest";
import { createEngine } from "@orderup/sync";
import { createAppwriteRemote } from "@orderup/sync/adapters/appwriteRemote";
import { gateRemote } from "@orderup/sync/adapters/gatedRemote";
import { sqliteWasmOpfs } from "@orderup/sync/adapters/sqliteWasmOpfs";
import SqliteWorker from "@orderup/sync/adapters/sqliteWasmWorker?worker";
import { appwriteConfig, client, isConnected } from "./backend/appwrite";

const NOT_SET_UP = "No server is set up yet, so changes stay on this device.";
import { deviceId } from "./device";

export const engine = createEngine({
  manifest,
  storage: sqliteWasmOpfs({ createWorker: () => new SqliteWorker(), filename: "/orderup.sqlite3", directory: "/orderup" }),
  remote: gateRemote(isConnected, createAppwriteRemote({ client, databaseId: appwriteConfig.databaseId, postDocumentFunctionId: appwriteConfig.postDocumentFunctionId }), NOT_SET_UP),
  device: { id: deviceId() },
});
