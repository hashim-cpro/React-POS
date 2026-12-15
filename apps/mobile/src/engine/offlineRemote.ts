import type { Remote } from "@orderup/sync";

const notSetUp = (): Promise<never> => Promise.reject(new Error("Set the server address and project in Sync to start syncing"));

export const offlineRemote: Remote = {
  pull: notSetUp,
  pullChildren: notSetUp,
  upsert: notSetUp,
  create: notSetUp,
  postDocument: notSetUp,
  subscribe: () => () => undefined,
};
