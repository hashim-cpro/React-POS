import type { Row } from "../manifest/index.ts";
import { migrate } from "../storage/migrate.ts";
import { errorMessage } from "../util/errorMessage.ts";
import { createSerial } from "../util/serial.ts";
import { backoffDelay, DEFAULT_RETRY } from "./backoff.ts";
import { createCatalog } from "./catalog.ts";
import { REJECTIONS_TABLE, type EngineContext } from "./context.ts";
import { createId as defaultCreateId } from "./createId.ts";
import { createNotifier } from "./notifier.ts";
import { pendingCount } from "./outbox.ts";
import { discardAccepted } from "./provisional.ts";
import { createPull } from "./pull.ts";
import { createPush } from "./push.ts";
import { deleteRejection, listRejections } from "./rejections.ts";
import { createRowStore, type RowsOptions } from "./rowStore.ts";
import { createStatusStore } from "./status.ts";
import type { Engine, EngineOptions } from "./types.ts";
import { createWrites } from "./writes.ts";

const DEFAULT_PAGE_SIZE = 500;
const DEFAULT_POLL_MS = 30000;
const REALTIME_DEBOUNCE_MS = 50;

export const createEngine = (options: EngineOptions): Engine => {
  const { storage, remote } = options;
  const catalog = createCatalog(options.manifest);
  const notifier = createNotifier();
  const status = createStatusStore();
  const serial = createSerial();
  const retry = options.retry ?? DEFAULT_RETRY;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  let markReady: () => void = () => undefined;
  const ready = new Promise<void>((resolve) => {
    markReady = resolve;
  });
  let running = false;
  let failures = 0;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let pollTimer: ReturnType<typeof setInterval> | undefined;
  let unsubscribeRemote: (() => void) | undefined;
  let pushQueued = false;
  const realtimeTables = new Set<string>();

  const refreshPending = () =>
    pendingCount(storage).then(
      (pending) => status.set({ pending }),
      () => undefined,
    );

  const later = (delay: number, work: () => void) => {
    const timer = setTimeout(() => {
      timers.delete(timer);
      work();
    }, delay);
    timers.add(timer);
    return timer;
  };

  const context: EngineContext = {
    catalog,
    storage,
    remote,
    rows: createRowStore(catalog),
    device: options.device,
    pageSize: options.pageSize ?? DEFAULT_PAGE_SIZE,
    now: options.now ?? (() => new Date().toISOString()),
    createId: options.createId ?? defaultCreateId,
    notify: (tables) => notifier.emit(tables),
    changed: (tables) => {
      notifier.emit(tables);
      void refreshPending();
      queuePush();
    },
  };

  const push = createPush(context);
  const pull = createPull(context);
  const writes = createWrites(context);

  const fullCycle = async () => {
    let pushError: unknown;
    await push().catch((error: unknown) => {
      pushError = error;
    });
    const reached = await pull();
    const discarded = await storage.transaction(discardAccepted);
    notifier.emit(discarded);
    if (pushError) throw pushError;
    return reached;
  };

  const scheduleRetry = () => {
    if (retryTimer || !running) return;
    retryTimer = later(backoffDelay(failures, retry), () => {
      retryTimer = undefined;
      void syncNow();
    });
  };

  const run = (task: () => Promise<boolean>, full: boolean): Promise<void> =>
    serial(async () => {
      if (!running) return;
      status.set({ syncing: true });
      try {
        const reached = await task();
        failures = 0;
        if (reached) status.set({ online: true, lastError: null, ...(full ? { lastSyncedAt: context.now() } : {}) });
      } catch (error) {
        failures += 1;
        status.set({ online: false, lastError: errorMessage(error) });
        scheduleRetry();
      } finally {
        await refreshPending();
        status.set({ syncing: false });
      }
    });

  const syncNow = async () => {
    await ready;
    return run(fullCycle, true);
  };

  function queuePush() {
    if (pushQueued || !running) return;
    pushQueued = true;
    later(0, () => {
      pushQueued = false;
      void run(push, false);
    });
  }

  const onRemoteChange = (table: string) => {
    if (!catalog.manifest.tables.some((candidate) => candidate.name === table)) return;
    if (!realtimeTables.size) {
      later(REALTIME_DEBOUNCE_MS, () => {
        const tables = [...realtimeTables];
        realtimeTables.clear();
        void run(() => pull(tables), false);
      });
    }
    realtimeTables.add(table);
  };

  const withReady =
    <A extends unknown[], R>(work: (...args: A) => Promise<R>) =>
    async (...args: A): Promise<R> => {
      await ready;
      return work(...args);
    };

  return {
    async start() {
      if (running) return;
      await migrate(storage, options.manifest);
      running = true;
      markReady();
      await refreshPending();
      unsubscribeRemote = remote.subscribe(
        catalog.manifest.tables.map((table) => table.name),
        onRemoteChange,
      );
      const pollMs = options.pollIntervalMs ?? DEFAULT_POLL_MS;
      if (pollMs > 0) pollTimer = setInterval(() => void syncNow(), pollMs);
      void syncNow();
    },
    async stop() {
      running = false;
      unsubscribeRemote?.();
      unsubscribeRemote = undefined;
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = undefined;
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
      retryTimer = undefined;
      pushQueued = false;
      realtimeTables.clear();
      await serial(async () => undefined);
    },
    async query<T = Row>(sql: string, params?: readonly unknown[]): Promise<T[]> {
      await ready;
      return storage.exec<T>(sql, params);
    },
    rows: withReady((table: string, rowOptions?: RowsOptions) => context.rows.select(storage, catalog.table(table), rowOptions)),
    get: withReady((table: string, id: string) => context.rows.read(storage, catalog.table(table), id)),
    insert: withReady(writes.insert),
    seed: withReady(writes.seed),
    update: withReady(writes.update),
    remove: withReady(writes.remove),
    restore: withReady(writes.restore),
    postDocument: withReady(writes.postDocument),
    subscribe: notifier.subscribe,
    status: status.get,
    onStatus: status.subscribe,
    rejections: withReady(() => listRejections(storage)),
    dismissRejection: withReady(async (id: string) => {
      await storage.transaction((tx) => deleteRejection(tx, id));
      notifier.emit([REJECTIONS_TABLE]);
    }),
    syncNow,
  };
};
