import { DocumentProblem } from "@orderup/books";
import { deviceId, staffIdFor } from "./device";
import { engine } from "./database";
import { enqueueWrite } from "./writeQueue";

export const describeFailure = (error) => (error instanceof DocumentProblem ? error.problems.join(" ") : (error?.message ?? String(error)));

export const runCommand = (task, label = "command") => enqueueWrite(() => task(engine), label);

export const actor = (state) => ({ deviceId: deviceId(), postedBy: staffIdFor(state.auth.user) });
