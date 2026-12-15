import { DocumentProblem } from "@orderup/books";
import { deviceId, staffIdFor } from "./device";
import { engine } from "./engine";
import { enqueueWrite } from "./writeQueue";

export const describeFailure = (error) => (error instanceof DocumentProblem ? error.problems.join(" ") : (error?.message ?? String(error)));

export const runCommand = (task) => enqueueWrite(() => task(engine), "command");

export const actor = (state) => ({ deviceId: deviceId(), postedBy: staffIdFor(state.auth.user) });
