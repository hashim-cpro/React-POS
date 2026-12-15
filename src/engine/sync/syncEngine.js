import { appwriteConfig } from "../backend/appwriteConfig";
import { readUserDocument, writeUserDocument } from "../backend/userDocuments";
import captureError from "../reporting/captureError";
import browserStorage from "../storage/browserStorage";
import createSyncEngine from "./createSyncEngine";

export const syncEngine = createSyncEngine({
  collections: appwriteConfig.collections,
  read: readUserDocument,
  write: writeUserDocument,
  storage: browserStorage(),
  report: captureError,
  events: globalThis.window,
  isOnline: () => globalThis.navigator?.onLine ?? true,
});

export const { loadUserData } = syncEngine;
