import { createAsyncThunk } from "@reduxjs/toolkit";
import classifyError, { describeError } from "../errors/classifyError";
import { syncFailed } from "./syncSlice";

export default function createLoadUserData({ collections, read, report, context }) {
  return createAsyncThunk("userData/load", async (userId, { getState, dispatch }) => {
    const keys = Object.keys(collections).filter((key) => collections[key]);
    const results = await Promise.allSettled(keys.map((key) => read(collections[key], userId)));
    const state = getState();
    const ownsLocalData = !context.ownerId || context.ownerId === userId;
    if (context.ownerId !== userId) context.outbox.clear();
    context.ownerId = userId;

    const errors = {};
    const data = Object.fromEntries(
      keys.map((key, index) => {
        const result = results[index];
        if (result.status === "fulfilled") {
          context.blocked.delete(key);
          return [key, context.outbox.has(key) ? state[key] : result.value];
        }
        const error = classifyError(result.reason);
        context.blocked.add(key);
        errors[key] = describeError(error);
        report(error, { area: "sync", context: { collection: key, step: "load" } });
        return [key, ownsLocalData ? state[key] : undefined];
      })
    );

    if (Object.keys(errors).length) dispatch(syncFailed({ errors }));
    return data;
  });
}
