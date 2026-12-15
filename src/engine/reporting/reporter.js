import { reportsEnabled, sendReport } from "../backend/reports";
import browserStorage from "../storage/browserStorage";
import createReporter from "./createReporter";

export const reporter = createReporter({
  storage: browserStorage(),
  send: sendReport,
  canSend: reportsEnabled,
  now: () => new Date().toISOString(),
  createId: () => globalThis.crypto?.randomUUID?.() ?? `report-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  location: () => globalThis.location,
});
