import { createAppwriteStore } from "../shared/store.ts";
import { type FunctionContext, databaseId, tablesFor, userIdOf } from "../shared/runtime.ts";
import { handlePostDocument } from "./handle.ts";

export default async ({ req, res, error }: FunctionContext) => {
  try {
    const staffId = userIdOf(req);
    const outcome = await handlePostDocument(req.bodyJson, createAppwriteStore(tablesFor(req), databaseId()), {
      now: new Date().toISOString(),
      ...(staffId ? { staffId } : {}),
    });
    return res.json(outcome);
  } catch (problem) {
    error(String(problem));
    return res.json({ error: "The document could not be posted right now" }, 500);
  }
};
