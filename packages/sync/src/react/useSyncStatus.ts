import { useSyncExternalStore } from "react";
import type { SyncStatus } from "../engine/status.ts";
import { useEngine } from "./useEngine.ts";

export const useSyncStatus = (): SyncStatus => {
  const engine = useEngine();
  return useSyncExternalStore(engine.onStatus, engine.status, engine.status);
};
