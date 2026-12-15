import { seedSystemRows } from "@orderup/books";
import { connectToHub } from "../services/appwrite";
import { syncFailed, syncStatusChanged } from "../store/syncSlice";
import "./allReadModels";
import { describeFailure } from "./commands";
import { engine } from "./engine";
import { connectReadModels } from "./readModels";
import systemRows from "./systemRows";
import { onWriteFailed } from "./writeQueue";

export const startData = async (store) => {
  onWriteFailed((error, label) => {
    console.error(`Could not save ${label}`, error);
    store.dispatch(syncFailed(describeFailure(error)));
  });
  engine.onStatus((status) => store.dispatch(syncStatusChanged(status)));
  await connectToHub();
  await engine.start();
  await seedSystemRows(engine, systemRows);
  return connectReadModels(engine, store);
};

export const retrySync = () => () => engine.syncNow();
