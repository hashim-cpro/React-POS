import { vi } from "vitest";
import { createSyncEngine } from "../engine";
import { createMemoryStorage } from "../journal";
import { RECORD_TABLE_IDS } from "../schema";
import { STORE_ID, USER_ID } from "./fakeServer";

export const settle = async (ms = 0) => {
  await vi.advanceTimersByTimeAsync(ms);
  for (let round = 0; round < 10; round += 1) await vi.advanceTimersByTimeAsync(0);
};

export const startEngine = ({ server, storage = createMemoryStorage(), docs = [], tables = RECORD_TABLE_IDS, locks, errors = [] } = {}) =>
  createSyncEngine({
    transport: server.transport,
    storage,
    scope: { userId: USER_ID, storeId: STORE_ID },
    tables,
    docs,
    locks,
    Channel: null,
    permissionsFor: () => [],
    onError: (error) => errors.push(error),
  }).start();

export const tableOf = (engine, table) => engine.getSnapshot().view.tables[table];

export const recordIn = (engine, table, id) => tableOf(engine, table).find((record) => record.id === id);

export const statusOf = (engine) => engine.getSnapshot().status;

export const createLocks = () => {
  const holders = new Set();
  const queues = new Map();
  const release = (name) => {
    holders.delete(name);
    queues.get(name)?.shift()?.();
  };
  return {
    request: (name, { signal } = {}, callback) =>
      new Promise((resolve, reject) => {
        const grant = () => {
          holders.add(name);
          Promise.resolve(callback())
            .then(resolve, reject)
            .finally(() => release(name));
        };
        if (!holders.has(name)) {
          grant();
          return;
        }
        const queue = queues.get(name) ?? [];
        queues.set(name, queue);
        queue.push(grant);
        signal?.addEventListener("abort", () => {
          const index = queue.indexOf(grant);
          if (index === -1) return;
          queue.splice(index, 1);
          reject(new Error("aborted"));
        });
      }),
  };
};
