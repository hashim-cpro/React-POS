import type { Remote } from "../remote/types.ts";

export const createOfflineRemote = (message: string): Remote => {
  const refuse = (): Promise<never> => Promise.reject(new Error(message));
  return { pull: refuse, pullChildren: refuse, upsert: refuse, create: refuse, postDocument: refuse, subscribe: () => () => undefined };
};

export const gateRemote = (isReady: () => boolean, remote: Remote, message: string): Remote => {
  const offline = createOfflineRemote(message);
  const pick = () => (isReady() ? remote : offline);
  return {
    pull: (request) => pick().pull(request),
    pullChildren: (request) => pick().pullChildren(request),
    upsert: (table, row) => pick().upsert(table, row),
    create: (table, row) => pick().create(table, row),
    postDocument: (post) => pick().postDocument(post),
    subscribe: (tables, onChange) => pick().subscribe(tables, onChange),
  };
};
