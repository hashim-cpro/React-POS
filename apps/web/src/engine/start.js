import { seedSystemRows } from "@orderup/books";
import { connectToHub } from "./backend/appwrite";
import { syncFailed, syncStatusChanged } from "./sync/syncSlice";
import "./allReadModels";
import { describeFailure } from "./commands";
import { engine } from "./database";
import { connectReadModels } from "./readModels";
import systemRows from "./systemRows";
import { reporter } from "./reporting/reporter";
import { onWriteFailed, writesSettled } from "./writeQueue";

const REPORT_LABEL = "problem report";

export const startData = async (store) => {
  onWriteFailed((error, label) => {
    store.dispatch(syncFailed(describeFailure(error)));
    if (label !== REPORT_LABEL) reporter.captureError(error, { area: "sync", context: { label } });
  });
  engine.onStatus((status) => store.dispatch(syncStatusChanged(status)));
  await connectToHub();
  await engine.start();
  await seedSystemRows(engine, systemRows);
  return connectReadModels(engine, store);
};

export const retrySync = () => () => engine.syncNow();

export const flushChanges = async () => {
  await writesSettled();
  await engine.syncNow().catch(() => undefined);
  return engine.status().pending === 0;
};
