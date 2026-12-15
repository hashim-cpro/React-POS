import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import memoryStorage from "../storage/memoryStorage";
import { SYNC_DELAY } from "../sync/createSyncEngine";
import { syncRetryRequested } from "../sync/syncSlice";
import { auth, createTestSetup, httpError, itemAdded } from "./testStore";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const signInAndLoad = async (setup, userId = "user-1") => {
  setup.store.dispatch(auth.actions.userRestored(userId));
  await setup.store.dispatch(setup.engine.loadUserData(userId));
};

describe("loading and the local copy", () => {
  it("keeps unsaved changes through a reload and sends them after loading", async () => {
    const storage = memoryStorage();
    const server = { "inventory-collection": { items: ["old"] } };
    const first = createTestSetup({ storage, server, online: { value: false } });
    first.store.dispatch(auth.actions.signedIn("user-1"));
    first.store.dispatch(itemAdded("inventory", "apple"));

    const second = createTestSetup({ storage, server });
    expect(second.store.getState().inventory.items).toEqual(["apple"]);
    expect(second.engine.pendingCount()).toBe(1);
    await signInAndLoad(second);
    expect(second.store.getState().inventory.items).toEqual(["apple"]);
    await vi.advanceTimersByTimeAsync(SYNC_DELAY);
    expect(second.writes.map((entry) => entry.data)).toEqual([{ items: ["apple"] }]);
  });

  it("discards another user's unsaved changes", async () => {
    const storage = memoryStorage();
    const first = createTestSetup({ storage, online: { value: false } });
    first.store.dispatch(auth.actions.signedIn("user-1"));
    first.store.dispatch(itemAdded("inventory", "apple"));

    const second = createTestSetup({ storage, server: { "inventory-collection": { items: ["theirs"] } } });
    await signInAndLoad(second, "user-2");
    expect(second.store.getState().inventory.items).toEqual(["theirs"]);
    expect(second.engine.pendingCount()).toBe(0);
  });

  it("loads what it can when one collection fails and never overwrites the failed one", async () => {
    const read = async (collectionId) => {
      if (collectionId === "sales-collection") throw httpError(500);
      return { items: ["server apple"] };
    };
    const setup = createTestSetup({ read });
    await signInAndLoad(setup);
    expect(setup.store.getState().inventory.items).toEqual(["server apple"]);
    expect(setup.store.getState().sync.errors.sales.kind).toBe("server");
    expect(setup.reports[0]).toMatchObject({ area: "sync", context: { collection: "sales", step: "load" } });

    setup.store.dispatch(itemAdded("sales", "sale-1"));
    await vi.advanceTimersByTimeAsync(SYNC_DELAY);
    expect(setup.writes).toHaveLength(0);
    expect(setup.engine.pendingCount()).toBe(1);
  });

  it("reloads a failed collection on retry, then sends held changes", async () => {
    let salesDown = true;
    const read = async (collectionId) => {
      if (collectionId === "sales-collection" && salesDown) throw httpError(500);
      return undefined;
    };
    const setup = createTestSetup({ read });
    await signInAndLoad(setup);
    setup.store.dispatch(itemAdded("sales", "sale-1"));
    salesDown = false;
    setup.store.dispatch(syncRetryRequested());
    await vi.advanceTimersByTimeAsync(SYNC_DELAY);
    expect(setup.writes.map((entry) => entry.collectionId)).toEqual(["sales-collection"]);
    expect(setup.store.getState().sales.items).toEqual(["sale-1"]);
  });

  it("clears the local copy on sign out", async () => {
    const storage = memoryStorage();
    const setup = createTestSetup({ storage, online: { value: false } });
    setup.store.dispatch(auth.actions.signedIn("user-1"));
    setup.store.dispatch(itemAdded("inventory", "apple"));
    setup.engine.clearLocalData();
    expect(setup.engine.pendingCount()).toBe(0);
    expect(createTestSetup({ storage }).engine.restoreLocalState()).toBeUndefined();
  });

  it("reports whether everything was saved before sign out", async () => {
    const online = { value: false };
    const setup = createTestSetup({ online });
    setup.store.dispatch(auth.actions.signedIn("user-1"));
    setup.store.dispatch(itemAdded("inventory", "apple"));
    expect(await setup.engine.flushNow()).toBe(false);
    online.value = true;
    expect(await setup.engine.flushNow()).toBe(true);
  });
});
