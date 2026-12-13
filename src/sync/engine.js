import { encodeCreate, findCorruption, validatePatch } from "./codec";
import { classifyError, FAILURE, SyncGuardError, SyncValidationError } from "./errors";
import { effectTargets, hasEffects, NO_EFFECTS, recordEffects } from "./effects";
import { createJournal } from "./journal";
import { createBroadcast, createLeadership } from "./leadership";
import { deepEqual, isPathOp } from "./paths";
import { createProjector } from "./projection";
import { createReplica } from "./replica";
import { RECORD_TABLES, tableLabel } from "./schema";
import { performOp } from "./sender";

export const SYNC_LIMITS = {
  backoffBase: 1000,
  backoffMax: 30000,
  settleTimeout: 30000,
  deleteRefetch: [2000, 6000],
  burstDeletes: 25,
  burstWindow: 10000,
  sessionCheck: 15000,
  resyncInterval: 5 * 60 * 1000,
  staleAfter: 60000,
};

export const SYNC_PHASES = { idle: "idle", loading: "loading", ready: "ready", error: "error", stopped: "stopped" };

const ROW_ID = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,35}$/;

const randomHex = (random, length) => Array.from({ length }, () => Math.floor(random() * 16).toString(16)).join("");

const describe = (table, record) => {
  const name = record?.name ?? record?.partyName ?? record?.category ?? record?.supplier ?? (record?.number ? `#${record.number}` : null);
  return name ? `${tableLabel(table)} “${name}”` : tableLabel(table);
};

const changedFields = (current, input) =>
  Object.fromEntries(Object.entries(input).filter(([key, value]) => !["id", "createdAt", "updatedAt"].includes(key) && !deepEqual(current[key], value)));

const sameTarget = (a, b) => a.table === b.table && a.rowId === b.rowId && a.doc === b.doc;

export const createSyncEngine = ({
  transport,
  storage,
  scope,
  tables = [],
  docs = [],
  permissionsFor = () => [],
  locks,
  Channel,
  clock = () => Date.now(),
  random = Math.random,
  timers = { set: (callback, delay) => setTimeout(callback, delay), clear: (id) => clearTimeout(id) },
  onError = (error) => console.error(error),
}) => {
  const scopeKey = [scope.userId, scope.storeId ?? "account"].join(":");
  const journal = createJournal({ storage, scope: scopeKey });
  const replica = createReplica();
  const projector = createProjector();
  const leadership = createLeadership({ name: `orderup-sync:${scopeKey}`, locks });
  const broadcast = createBroadcast({ name: `orderup-sync:${scopeKey}`, Channel });
  const context = { transport, scope, permissionsFor };
  const listeners = new Set();
  const notices = new Map();
  const docBase = Object.fromEntries(docs.map((doc) => [doc, {}]));
  const timerIds = new Set();
  const tabId = randomHex(random, 6);

  let ops = [];
  let settling = [];
  let view = { tables: Object.fromEntries(tables.map((table) => [table, []])), docs: { ...docBase } };
  let state = { phase: SYNC_PHASES.idle, loadError: null, connected: false, paused: null, sending: false, refreshing: false, lastSavedAt: null, syncedAt: null, lastError: null };
  let snapshot = null;
  let stopped = true;
  let pumping = false;
  let pumpAgain = false;
  let wakeTimer = null;
  let sessionTimer = null;
  let loadAttempts = 0;
  let openedBefore = false;
  let lastStamp = 0;
  let counter = 0;
  let deleteTimes = [];
  let cleanups = [];

  const now = () => clock();
  const isoNow = () => new Date(now()).toISOString();

  const later = (delay, callback) => {
    const id = timers.set(() => {
      timerIds.delete(id);
      if (!stopped) callback();
    }, Math.max(0, delay));
    timerIds.add(id);
    return id;
  };

  const cancel = (id) => {
    if (id == null) return;
    timers.clear(id);
    timerIds.delete(id);
  };

  const backoff = (attempts) => {
    const ceiling = Math.min(SYNC_LIMITS.backoffMax, SYNC_LIMITS.backoffBase * 2 ** Math.max(0, attempts - 1));
    return Math.round(ceiling / 2 + (random() * ceiling) / 2);
  };

  const nextOpId = () => {
    lastStamp = Math.max(now(), lastStamp);
    counter += 1;
    return `${lastStamp.toString(36).padStart(10, "0")}-${counter.toString(36).padStart(6, "0")}-${tabId}`;
  };

  const newRowId = () => `${now().toString(16)}${randomHex(random, 9)}`.slice(0, 20);

  const issueOf = (op) => ({
    id: op.id,
    kind: op.failure.kind,
    message: op.failure.message,
    detail: op.failure.detail ?? null,
    label: op.label,
    table: op.table ?? null,
    rowId: op.rowId ?? null,
    at: op.failure.at,
    attempts: op.attempts ?? 0,
    canRetry: true,
    canDiscard: true,
  });

  const buildStatus = () => {
    const open = ops.filter((op) => op.status !== "failed");
    const waiting = open.filter((op) => op.retryAt).map((op) => op.retryAt);
    return {
      ...state,
      leader: leadership.isLeader(),
      pending: open.length,
      nextRetryAt: waiting.length ? Math.min(...waiting) : null,
      issues: [...ops.filter((op) => op.status === "failed").map(issueOf), ...notices.values()],
    };
  };

  const emit = () => {
    snapshot = { view, status: buildStatus() };
    listeners.forEach((listener) => {
      try {
        listener(snapshot);
      } catch (error) {
        onError(error);
      }
    });
  };

  const activeEffects = () => [...ops.map((op) => op.effects ?? NO_EFFECTS), ...settling.map((entry) => entry.effects)];

  const recompute = (affectedTables = tables, affectedDocs = docs) => {
    const effects = activeEffects();
    const nextTables = { ...view.tables };
    affectedTables.filter((table) => tables.includes(table)).forEach((table) => {
      nextTables[table] = projector.projectTable(table, replica.rows(table), ops, effects);
    });
    const nextDocs = { ...view.docs };
    affectedDocs.filter((doc) => docs.includes(doc)).forEach((doc) => {
      nextDocs[doc] = projector.projectDoc(doc, docBase[doc], ops);
    });
    view = { tables: nextTables, docs: nextDocs };
  };

  const tablesTouchedBy = (entry) => [entry.table, ...effectTargets(entry.effects ?? NO_EFFECTS).map((target) => target.table)].filter(Boolean);

  const refresh = (...entries) => {
    if (entries.length) recompute([...new Set(entries.flatMap(tablesTouchedBy))], [...new Set(entries.map((entry) => entry.doc).filter(Boolean))]);
    else recompute();
    emit();
  };

  const notice = (id, details) => {
    notices.set(id, { id, canRetry: false, canDiscard: true, attempts: 0, table: null, rowId: null, detail: null, at: now(), ...details });
  };

  const report = (error, label) => {
    const failure = classifyError(error);
    const message = error instanceof SyncValidationError || error instanceof SyncGuardError ? error.message : failure.message;
    notice(`notice-${nextOpId()}`, { kind: failure.kind, message, detail: failure.detail, label });
    if (failure.kind === FAILURE.bug) onError(error);
    emit();
  };

  const guarded = (label, action) => {
    try {
      return action();
    } catch (error) {
      report(error, label);
      return null;
    }
  };

  const belongs = (row) => !scope.storeId || row?.storeId === scope.storeId;

  const unconfirmedId = (table, rowId) => `unconfirmed:${table}:${rowId}`;

  const inspect = (table, row) => {
    if (row.createdBy) notices.delete(unconfirmedId(table, row.$id));
    const broken = findCorruption(table, row);
    const id = `corrupt:${table}:${row.$id}`;
    if (!broken.length) {
      notices.delete(id);
      return;
    }
    notice(id, {
      kind: FAILURE.invalid,
      table,
      rowId: row.$id,
      label: describe(table, row),
      message: `Some details (${broken.join(", ")}) of this record are damaged on the server and can't be shown.`,
    });
  };

  const commit = (op) => journal.save(op);

  const forget = (op) => {
    journal.remove(op);
    ops = ops.filter((entry) => entry !== op);
  };

  const recordOf = (table, rowId) => view.tables[table]?.find((record) => record.id === rowId) ?? null;

  const opsFor = (target) => ops.filter((op) => sameTarget(op, target));

  const requireTable = (table) => {
    if (!tables.includes(table) || !RECORD_TABLES[table]) throw new SyncGuardError(`${table} isn't synced here.`);
  };

  const enqueue = (op) => {
    commit(op);
    ops = [...ops, op];
    refresh(op);
    pump();
  };

  const create = (table, record, options = {}) =>
    guarded(options.label ?? describe(table, record), () => {
      requireTable(table);
      const rowId = record.id ?? newRowId();
      if (!ROW_ID.test(rowId)) throw new SyncGuardError(`${rowId} isn't a valid record id.`);
      if (recordOf(table, rowId)) throw new SyncGuardError(`A ${tableLabel(table)} with id ${rowId} already exists.`);
      const full = { ...record, id: rowId, createdAt: record.createdAt ?? isoNow() };
      encodeCreate(table, full);
      enqueue({
        id: nextOpId(),
        kind: "create",
        table,
        rowId,
        record: full,
        effects: recordEffects(table, full, 1),
        label: options.label ?? describe(table, full),
        at: isoNow(),
        attempts: 0,
        status: "queued",
      });
      return recordOf(table, rowId);
    });

  const mergeInto = (last, changes) => {
    if (last.kind === "patch") return { ...last, changes: { ...last.changes, ...changes } };
    const record = { ...last.record, ...changes };
    encodeCreate(last.table, record);
    return { ...last, record, effects: recordEffects(last.table, record, 1) };
  };

  const update = (table, rowId, input, options = {}) =>
    guarded(options.label ?? describe(table, recordOf(table, rowId)), () => {
      requireTable(table);
      const current = recordOf(table, rowId);
      if (!current) throw new SyncGuardError(`This ${tableLabel(table)} no longer exists.`);
      const changes = changedFields(current, input);
      if (!Object.keys(changes).length) return current;
      validatePatch(table, changes);
      const last = opsFor({ table, rowId }).at(-1);
      if (last?.status === "queued" && ["create", "patch"].includes(last.kind) && !last.retryAt) {
        const merged = mergeInto(last, changes);
        commit(merged);
        ops = ops.map((op) => (op === last ? merged : op));
        refresh(merged);
        pump();
        return recordOf(table, rowId);
      }
      enqueue({ id: nextOpId(), kind: "patch", table, rowId, changes, label: options.label ?? describe(table, current), at: isoNow(), attempts: 0, status: "queued" });
      return recordOf(table, rowId);
    });

  const guardBurst = (bulk) => {
    if (bulk) return;
    const since = now() - SYNC_LIMITS.burstWindow;
    deleteTimes = [...deleteTimes.filter((time) => time > since), now()];
    if (deleteTimes.length > SYNC_LIMITS.burstDeletes) {
      throw new SyncGuardError("Stopped a burst of deletions to protect your data. Delete fewer records at a time, or confirm a bulk delete.");
    }
  };

  const remove = (table, rowId, options = {}) =>
    guarded(options.label ?? describe(table, recordOf(table, rowId)), () => {
      requireTable(table);
      const current = recordOf(table, rowId);
      if (!current) return null;
      guardBurst(options.bulk);
      const rowOps = opsFor({ table, rowId });
      const unsent = rowOps.some((op) => op.kind === "create" && !op.attempts) && rowOps.every((op) => op.status !== "inflight");
      if (unsent) {
        rowOps.forEach(forget);
        refresh(...rowOps);
        return current;
      }
      enqueue({
        id: nextOpId(),
        kind: "delete",
        table,
        rowId,
        record: current,
        effects: recordEffects(table, current, -1),
        bulk: Boolean(options.bulk),
        label: options.label ?? describe(table, current),
        at: isoNow(),
        attempts: 0,
        status: "queued",
      });
      return current;
    });

  const absolutePatch = ({ table, rowId, column, delta }) => ({
    table,
    rowId,
    changes: { [column]: Math.round(((Number(recordOf(table, rowId)?.[column]) || 0) + delta) * 1e6) / 1e6 },
  });

  const call = (action, input = {}, options = {}) =>
    guarded(options.label ?? action, () => {
      const effects = { deltas: [], patches: [...(options.effects?.patches ?? []), ...(options.effects?.deltas ?? []).map(absolutePatch)] };
      enqueue({ id: nextOpId(), kind: "call", action, input, effects, label: options.label ?? action, at: isoNow(), attempts: 0, status: "queued" });
      return true;
    });

  const changeDoc = (doc, changes, options = {}) =>
    guarded(options.label ?? "settings", () => {
      if (!docs.includes(doc)) throw new SyncGuardError(`${doc} isn't synced here.`);
      if (!changes.length) return true;
      if (!changes.every(isPathOp)) throw new SyncGuardError("A settings change was malformed and was not saved.");
      const last = opsFor({ doc }).at(-1);
      if (last?.status === "queued" && !last.retryAt) {
        const merged = { ...last, changes: [...last.changes, ...changes] };
        commit(merged);
        ops = ops.map((op) => (op === last ? merged : op));
        refresh(merged);
        pump();
        return true;
      }
      enqueue({ id: nextOpId(), kind: "doc", doc, changes, label: options.label ?? "settings", at: isoNow(), attempts: 0, status: "queued" });
      return true;
    });

  const targetMarks = (effects) =>
    effectTargets(effects).map((target) => ({ ...target, mark: replica.get(target.table, target.rowId)?.$updatedAt ?? null }));

  const refetchTargets = async (entry) => {
    const rows = await Promise.all(
      entry.targets.map((target) =>
        transport
          .get(target.table, target.rowId)
          .then((row) => ({ target, row }))
          .catch((error) => ({ target, row: null, missing: classifyError(error).kind === FAILURE.notFound }))
      )
    );
    rows.forEach(({ target, row, missing }) => {
      if (row && belongs(row)) replica.upsert(target.table, row, now());
      if (missing) replica.remove(target.table, target.rowId, now());
    });
  };

  const isSettled = (entry) => {
    if (entry.done) return true;
    if (entry.kind === "create") {
      const row = replica.get(entry.table, entry.rowId);
      return !row || Boolean(row.createdBy);
    }
    if (entry.kind === "delete") return entry.targets.every((target) => (replica.get(target.table, target.rowId)?.$updatedAt ?? null) !== target.mark);
    return false;
  };

  const settle = () => {
    const finished = settling.filter(isSettled);
    if (!finished.length) return [];
    settling = settling.filter((entry) => !finished.includes(entry));
    finished.forEach((entry) => entry.timers.forEach(cancel));
    return finished;
  };

  const expire = async (entry) => {
    if (!settling.includes(entry)) return;
    await refetchTargets(entry).catch(() => undefined);
    if (entry.kind === "create" && !replica.get(entry.table, entry.rowId)?.createdBy) {
      notice(unconfirmedId(entry.table, entry.rowId), {
        kind: FAILURE.transient,
        table: entry.table,
        rowId: entry.rowId,
        label: entry.label,
        message: "Saved, but the server hasn't confirmed its stock and balance updates yet. Figures will correct themselves on the next refresh.",
      });
      load();
    }
    entry.done = true;
    refresh(entry, ...settle());
  };

  const startSettling = (op) => {
    const entry = { id: op.id, kind: op.kind, table: op.table, rowId: op.rowId, label: op.label, effects: op.effects, targets: op.marks ?? targetMarks(op.effects), timers: [] };
    settling = [...settling, entry];
    if (op.kind === "call") {
      refetchTargets(entry)
        .catch(() => undefined)
        .then(() => {
          entry.done = true;
          refresh(entry, ...settle());
        });
      return;
    }
    const recheck = () =>
      refetchTargets(entry)
        .then(() => refresh(entry, ...settle()))
        .catch(() => undefined);
    if (op.kind === "delete") SYNC_LIMITS.deleteRefetch.forEach((delay) => entry.timers.push(later(delay, recheck)));
    entry.timers.push(later(SYNC_LIMITS.settleTimeout, () => expire(entry)));
  };

  const acknowledge = (op, outcome) => {
    forget(op);
    const at = now();
    if (outcome.row) {
      const kept = replica.upsert(op.table, outcome.row, at) || Boolean(replica.get(op.table, op.rowId));
      if (!kept && op.kind === "create") noticeRefused(op);
      if (kept) broadcast.post({ type: "row", table: op.table, row: outcome.row });
    }
    if (outcome.removed) {
      replica.remove(op.table, op.rowId, at);
      broadcast.post({ type: "gone", table: op.table, rowId: op.rowId });
    }
    if (outcome.doc) {
      docBase[op.doc] = outcome.doc;
      broadcast.post({ type: "doc", doc: op.doc, value: outcome.doc });
    }
    if (hasEffects(op.effects)) startSettling(op);
    settle();
    state = { ...state, lastSavedAt: at, lastError: null };
  };

  const noticeRefused = (entry) =>
    notice(`rejected:${entry.id}`, {
      kind: FAILURE.forbidden,
      table: entry.table,
      rowId: entry.rowId,
      label: entry.label,
      message: "The server refused this record and removed it. You may not have permission to add it.",
    });

  const pause = (reason) => {
    if (state.paused === reason) return;
    state = { ...state, paused: reason };
    cancel(sessionTimer);
    const check = () => {
      sessionTimer = later(SYNC_LIMITS.sessionCheck, async () => {
        const valid = await transport.checkSession().catch(() => false);
        if (valid) resume();
        else check();
      });
    };
    check();
  };

  const resume = () => {
    cancel(sessionTimer);
    sessionTimer = null;
    state = { ...state, paused: null };
    emit();
    if (state.phase === SYNC_PHASES.ready) pump();
    else load();
  };

  const isAuthFailure = async (failure) => failure.kind === FAILURE.auth && !(await transport.checkSession().catch(() => false));

  const resolveFailure = async (error) => {
    const failure = { ...classifyError(error), at: now() };
    if (failure.kind !== FAILURE.auth || (await isAuthFailure(failure))) return failure;
    return { ...classifyError({ code: 403 }), at: failure.at };
  };

  const fail = async (op, error) => {
    const failure = await resolveFailure(error);
    const attempts = (op.attempts ?? 0) + 1;
    if (failure.retryable) {
      Object.assign(op, { status: "queued", attempts, failure, retryAt: now() + backoff(attempts) });
      commit(op);
      state = { ...state, lastError: failure };
      return "wait";
    }
    if (failure.kind === FAILURE.auth) {
      Object.assign(op, { status: "queued", failure, retryAt: null });
      commit(op);
      pause(FAILURE.auth);
      return "stop";
    }
    Object.assign(op, { status: "failed", attempts, failure, retryAt: null });
    commit(op);
    if (failure.kind === FAILURE.bug) onError(error);
    return "next";
  };

  const isBlocked = (op) => ops.some((other) => other.status === "failed" && other.id < op.id && sameTarget(other, op));

  const nextOp = () => ops.find((op) => op.status === "queued" && !isBlocked(op));

  const canSend = () => !stopped && leadership.isLeader() && state.phase === SYNC_PHASES.ready && !state.paused;

  const scheduleWake = (at) => {
    cancel(wakeTimer);
    wakeTimer = later(at - now(), () => {
      wakeTimer = null;
      pump();
    });
  };

  const sendOne = async (op) => {
    op.status = "inflight";
    op.marks = targetMarks(op.effects ?? NO_EFFECTS);
    state = { ...state, sending: true };
    emit();
    try {
      const outcome = await performOp(context, op);
      if (stopped) return "stop";
      if (ops.includes(op)) acknowledge(op, outcome);
      else journal.remove(op);
      refresh(op);
      return "next";
    } catch (error) {
      if (stopped) return "stop";
      if (!ops.includes(op)) return "next";
      const step = await fail(op, error);
      refresh(op);
      return step;
    }
  };

  async function pump() {
    if (pumping) {
      pumpAgain = true;
      return;
    }
    pumping = true;
    try {
      while (canSend()) {
        const op = nextOp();
        if (!op) break;
        if (op.retryAt && op.retryAt > now()) {
          scheduleWake(op.retryAt);
          break;
        }
        const step = await sendOne(op);
        if (step === "wait") {
          scheduleWake(op.retryAt);
          break;
        }
        if (step === "stop") break;
      }
    } catch (error) {
      report(error, "sync");
    } finally {
      pumping = false;
      if (state.sending) {
        state = { ...state, sending: false };
        if (!stopped) emit();
      }
      if (pumpAgain && !stopped) {
        pumpAgain = false;
        pump();
      }
    }
  }

  const applyLoaded = (rowsByTable, docValues, startedAt) => {
    tables.forEach((table, index) => {
      const rows = rowsByTable[index].filter(belongs);
      replica.replace(table, rows, startedAt);
      rows.forEach((row) => inspect(table, row));
    });
    docs.forEach((doc, index) => {
      docBase[doc] = docValues[index] ?? {};
    });
  };

  async function load() {
    if (stopped || state.refreshing) return;
    const startedAt = now();
    state = { ...state, refreshing: true, phase: state.phase === SYNC_PHASES.ready ? SYNC_PHASES.ready : SYNC_PHASES.loading };
    emit();
    try {
      const [rowsByTable, docValues] = await Promise.all([
        Promise.all(tables.map((table) => transport.list(table, scope))),
        Promise.all(docs.map((doc) => transport.loadDoc(doc, scope))),
      ]);
      if (stopped) return;
      applyLoaded(rowsByTable, docValues, startedAt);
      loadAttempts = 0;
      state = { ...state, refreshing: false, phase: SYNC_PHASES.ready, loadError: null, syncedAt: now() };
      settle();
      recompute();
      emit();
      pump();
    } catch (error) {
      if (stopped) return;
      loadAttempts += 1;
      const failure = await resolveFailure(error);
      state = { ...state, refreshing: false, phase: state.phase === SYNC_PHASES.ready ? SYNC_PHASES.ready : SYNC_PHASES.error, loadError: failure };
      if (failure.kind === FAILURE.auth) pause(FAILURE.auth);
      else later(backoff(loadAttempts), load);
      emit();
    }
  }

  const rejectedCreate = (table, rowId) => settling.find((entry) => entry.kind === "create" && entry.table === table && entry.rowId === rowId && !entry.done);

  const onRow = (table, row, deleted) => {
    if (stopped || !tables.includes(table) || !row?.$id || !belongs(row)) return;
    if (deleted) {
      const pending = replica.get(table, row.$id);
      const rejected = rejectedCreate(table, row.$id);
      replica.remove(table, row.$id, now());
      if (rejected && !pending?.createdBy) {
        rejected.done = true;
        noticeRefused(rejected);
      }
    } else {
      replica.upsert(table, row, now());
      inspect(table, row);
    }
    const finished = settle();
    refresh({ table }, ...finished);
  };

  const onDoc = (doc, value) => {
    if (stopped || !docs.includes(doc)) return;
    docBase[doc] = value ?? {};
    refresh({ doc });
  };

  const onOpen = () => {
    state = { ...state, connected: true };
    if (openedBefore || state.syncedAt) load();
    openedBefore = true;
    emit();
  };

  const onClose = () => {
    state = { ...state, connected: false };
    emit();
  };

  const onBroadcast = (message) => {
    if (!message || leadership.isLeader()) return;
    if (message.type === "row") onRow(message.table, message.row, false);
    if (message.type === "gone") onRow(message.table, { $id: message.rowId, storeId: scope.storeId }, true);
    if (message.type === "doc") onDoc(message.doc, message.value);
  };

  const unreadableNotice = (key) =>
    notice(`unreadable:${key}`, { kind: FAILURE.invalid, label: "unsaved change", storageKey: key, message: "A change saved on this device couldn't be read, so it can't be sent." });

  const readJournal = () => {
    const { ops: stored, unreadable } = journal.load();
    unreadable.forEach(unreadableNotice);
    const inflight = ops.filter((op) => op.status === "inflight");
    const merged = stored.map((op) => inflight.find((entry) => entry.id === op.id) ?? op);
    return [...merged, ...inflight.filter((op) => !merged.includes(op))].sort((a, b) => (a.id < b.id ? -1 : 1));
  };

  const onStorage = (key) => {
    if (stopped || !journal.owns(key)) return;
    ops = readJournal();
    recompute();
    emit();
    pump();
  };

  const start = () => {
    if (!stopped) return api;
    stopped = false;
    ops = readJournal();
    recompute();
    leadership.start(() => {
      emit();
      pump();
    });
    cleanups = [
      transport.subscribe({ tables, docs, scope }, { onRow, onDoc, onOpen, onClose }),
      storage.subscribe?.(onStorage),
      broadcast.listen(onBroadcast),
    ].filter(Boolean);
    const resync = () => later(SYNC_LIMITS.resyncInterval, () => {
      load();
      resync();
    });
    resync();
    load();
    return api;
  };

  const stop = () => {
    stopped = true;
    [...timerIds].forEach(cancel);
    settling = [];
    cleanups.forEach((cleanup) => {
      try {
        cleanup();
      } catch (error) {
        onError(error);
      }
    });
    cleanups = [];
    leadership.stop();
    broadcast.close();
    state = { ...state, phase: SYNC_PHASES.stopped, sending: false, connected: false };
    emit();
  };

  const retry = (id) => {
    const targets = ops.filter((op) => (id ? op.id === id : op.status === "failed" || op.retryAt));
    targets.forEach((op) => {
      Object.assign(op, { status: "queued", retryAt: null, failure: op.status === "failed" ? null : op.failure, attempts: op.status === "failed" ? 0 : op.attempts });
      commit(op);
    });
    if (state.paused) resume();
    if (state.phase !== SYNC_PHASES.ready) load();
    emit();
    pump();
  };

  const discard = (id) => {
    if (notices.has(id)) {
      const { storageKey } = notices.get(id);
      if (storageKey) storage.removeItem(storageKey);
      notices.delete(id);
      emit();
      return;
    }
    const op = ops.find((entry) => entry.id === id);
    if (!op || op.status === "inflight") return;
    const dropped = op.kind === "create" ? opsFor(op).filter((entry) => entry.status !== "inflight") : [op];
    dropped.forEach(forget);
    refresh(...dropped);
    pump();
  };

  const nudge = () => {
    ops.filter((op) => op.retryAt && op.status === "queued").forEach((op) => {
      op.retryAt = null;
    });
    if (state.paused) {
      transport.checkSession().then((valid) => valid && resume(), () => undefined);
      return;
    }
    if (state.phase !== SYNC_PHASES.ready || !state.syncedAt || now() - state.syncedAt > SYNC_LIMITS.staleAfter) load();
    pump();
  };

  const flushed = () =>
    new Promise((resolve) => {
      const check = () => {
        if (!ops.some((op) => op.status !== "failed") && !pumping) {
          unsubscribe();
          resolve(snapshot);
        }
      };
      const unsubscribe = subscribe(check);
      check();
    });

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  emit();

  const api = {
    start,
    stop,
    subscribe,
    getSnapshot: () => snapshot,
    record: recordOf,
    create,
    update,
    remove,
    call,
    changeDoc,
    retry,
    discard,
    resume,
    nudge,
    refresh: load,
    flushed,
  };
  return api;
};
