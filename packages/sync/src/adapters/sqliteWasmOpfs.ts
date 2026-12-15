import { createSqlStorage } from "../storage/createSqlStorage.ts";
import type { SqlDriver, SqlRow, SqlStorage } from "../storage/types.ts";
import type { WorkerRequest, WorkerResponse } from "./workerProtocol.ts";

type Distribute<T> = T extends unknown ? Omit<T, "id"> : never;

export interface OpfsOptions {
  createWorker: () => Worker;
  filename?: string;
  directory?: string;
}

const connect = async (options: OpfsOptions): Promise<SqlDriver> => {
  const worker = options.createWorker();
  const waiting = new Map<number, { resolve: (rows: SqlRow[]) => void; reject: (error: Error) => void }>();
  let nextId = 0;

  worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
    const response = event.data;
    const entry = waiting.get(response.id);
    waiting.delete(response.id);
    if ("error" in response) entry?.reject(new Error(response.error));
    else entry?.resolve(response.rows);
  };

  const send = (request: Distribute<WorkerRequest>): Promise<SqlRow[]> =>
    new Promise((resolve, reject) => {
      nextId += 1;
      waiting.set(nextId, { resolve, reject });
      worker.postMessage({ ...request, id: nextId });
    });

  await send({ type: "open", filename: options.filename ?? "/orderup.sqlite3", directory: options.directory ?? "/orderup" });

  return {
    run: (sql, params) => send({ type: "run", sql, params: [...params] }),
    close: async () => {
      await send({ type: "close" });
      worker.terminate();
    },
  };
};

export const sqliteWasmOpfs = (options: OpfsOptions): SqlStorage => createSqlStorage(() => connect(options));
