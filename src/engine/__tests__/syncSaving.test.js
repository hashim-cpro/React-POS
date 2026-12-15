import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SYNC_DELAY } from "../sync/createSyncEngine";
import { syncRetryRequested } from "../sync/syncSlice";
import { auth, createTestSetup, deferred, httpError, itemAdded } from "./testStore";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const signedInSetup = (options) => {
  const setup = createTestSetup(options);
  setup.store.dispatch(auth.actions.signedIn("user-1"));
  return setup;
};

describe("saving changes", () => {
  it("saves a change once the sync delay passes", async () => {
    const { store, writes } = signedInSetup();
    store.dispatch(itemAdded("inventory", "apple"));
    await vi.advanceTimersByTimeAsync(SYNC_DELAY - 1);
    expect(writes).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1);
    expect(writes).toEqual([{ collectionId: "inventory-collection", userId: "user-1", data: { items: ["apple"] } }]);
    expect(store.getState().sync.status).toBe("saved");
  });

  it("groups quick changes into one write", async () => {
    const { store, writes } = signedInSetup();
    store.dispatch(itemAdded("inventory", "apple"));
    store.dispatch(itemAdded("inventory", "pear"));
    await vi.advanceTimersByTimeAsync(SYNC_DELAY);
    expect(writes).toHaveLength(1);
    expect(writes[0].data.items).toEqual(["apple", "pear"]);
  });

  it("never runs two saves at once and sends the newest data afterwards", async () => {
    const calls = [];
    let running = 0;
    let maxRunning = 0;
    const write = vi.fn(async (collectionId, userId, data) => {
      running += 1;
      maxRunning = Math.max(maxRunning, running);
      const call = deferred();
      calls.push({ data, call });
      await call.promise;
      running -= 1;
    });
    const { store } = signedInSetup({ write });
    store.dispatch(itemAdded("inventory", "apple"));
    await vi.advanceTimersByTimeAsync(SYNC_DELAY);
    store.dispatch(itemAdded("inventory", "pear"));
    await vi.advanceTimersByTimeAsync(SYNC_DELAY * 3);
    expect(calls).toHaveLength(1);
    calls[0].call.resolve();
    await vi.advanceTimersByTimeAsync(0);
    expect(calls).toHaveLength(2);
    expect(calls[1].data.items).toEqual(["apple", "pear"]);
    calls[1].call.resolve();
    await vi.advanceTimersByTimeAsync(0);
    expect(maxRunning).toBe(1);
  });

  it("does nothing when signed out", async () => {
    const { store, writes } = createTestSetup();
    store.dispatch(itemAdded("inventory", "apple"));
    await vi.advanceTimersByTimeAsync(SYNC_DELAY);
    expect(writes).toHaveLength(0);
  });

  it("drops a pending save safely when the user signs out first", async () => {
    const { store, writes } = signedInSetup();
    store.dispatch(itemAdded("inventory", "apple"));
    store.dispatch(auth.actions.signedOut());
    await vi.advanceTimersByTimeAsync(SYNC_DELAY);
    expect(writes).toHaveLength(0);
  });

  it("ignores a save result that arrives after sign out", async () => {
    const call = deferred();
    const { store, engine } = signedInSetup({ write: () => call.promise });
    store.dispatch(itemAdded("inventory", "apple"));
    await vi.advanceTimersByTimeAsync(SYNC_DELAY);
    store.dispatch(auth.actions.signedOut());
    call.reject(httpError(500));
    await vi.advanceTimersByTimeAsync(0);
    expect(store.getState().sync.status).toBe("saving");
    expect(engine.pendingCount()).toBe(0);
  });
});

describe("failures and retries", () => {
  it("keeps the change, reports it and retries with backoff", async () => {
    let fail = true;
    const writes = [];
    const write = async (collectionId, userId, data) => {
      if (fail) throw httpError(503);
      writes.push(data);
    };
    const { store, engine, reports } = signedInSetup({ write });
    store.dispatch(itemAdded("inventory", "apple"));
    await vi.advanceTimersByTimeAsync(SYNC_DELAY);
    expect(store.getState().sync.status).toBe("failed");
    expect(store.getState().sync.errors.inventory.kind).toBe("server");
    expect(engine.pendingCount()).toBe(1);
    expect(reports).toHaveLength(1);
    expect(reports[0]).toMatchObject({ area: "sync", context: { collection: "inventory", step: "save" } });
    fail = false;
    await vi.advanceTimersByTimeAsync(1000);
    expect(writes).toHaveLength(1);
    expect(store.getState().sync.status).toBe("saved");
    expect(engine.pendingCount()).toBe(0);
  });

  it("waits for the user to retry after an error that won't fix itself", async () => {
    let fail = true;
    const write = vi.fn(async () => {
      if (fail) throw httpError(403);
    });
    const { store } = signedInSetup({ write });
    store.dispatch(itemAdded("inventory", "apple"));
    await vi.advanceTimersByTimeAsync(SYNC_DELAY);
    await vi.advanceTimersByTimeAsync(120000);
    expect(write).toHaveBeenCalledTimes(1);
    fail = false;
    store.dispatch(syncRetryRequested());
    await vi.advanceTimersByTimeAsync(0);
    expect(write).toHaveBeenCalledTimes(2);
    expect(store.getState().sync.status).toBe("saved");
  });

  it("holds changes while offline and sends them when the connection returns", async () => {
    const online = { value: false };
    const { store, writes, events } = signedInSetup({ online });
    store.dispatch(itemAdded("inventory", "apple"));
    await vi.advanceTimersByTimeAsync(SYNC_DELAY);
    expect(writes).toHaveLength(0);
    online.value = true;
    events.emit("online");
    await vi.advanceTimersByTimeAsync(0);
    expect(writes).toHaveLength(1);
  });

  it("reports writes into a full device storage without breaking the app", async () => {
    const storage = { getItem: () => null, setItem: () => { throw Object.assign(new Error("full"), { name: "QuotaExceededError" }); }, removeItem: () => {} };
    const { store, reports } = signedInSetup({ storage });
    expect(() => store.dispatch(itemAdded("inventory", "apple"))).not.toThrow();
    expect(reports[0].error.name).toBe("QuotaExceededError");
  });
});
