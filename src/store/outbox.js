import { initialPermissions } from "../../backend/functions/gateway/src/policy.js";
import { callGateway, GatewayError } from "../services/gateway";
import { createRow, deleteRow, updateRow } from "../services/rows";
import { rowDropped } from "./remoteActions";
import { syncFailed, syncStarted, syncSucceeded } from "./syncSlice";

const STORAGE_PREFIX = "orderup-outbox-";
const MAX_ATTEMPTS = 8;
const MAX_DELAY = 15000;

let storeId = null;
let outboxKey = null;
let dispatch = () => {};
let queue = [];
let sending = false;
let retryTimer;

const storageKey = () => `${STORAGE_PREFIX}${outboxKey}`;

const persist = () => localStorage.setItem(storageKey(), JSON.stringify(queue));

const restore = () => {
  try {
    return JSON.parse(localStorage.getItem(storageKey())) ?? [];
  } catch {
    return [];
  }
};

const create = (op) => createRow(op.tableId, op.id, { ...op.data, storeId }, initialPermissions(op.tableId, storeId));

const put = (op) => updateRow(op.tableId, op.id, op.data).catch((error) => (error?.code === 404 ? create(op) : Promise.reject(error)));

const perform = (op) => {
  if (op.kind === "create") return create(op);
  if (op.kind === "put") return put(op);
  if (op.kind === "update") return updateRow(op.tableId, op.id, op.data);
  if (op.kind === "delete") return deleteRow(op.tableId, op.id);
  return callGateway(op.action, { storeId, ...op.input });
};

const statusOf = (error) => (error instanceof GatewayError ? error.status : error?.code ?? 0);

const outcome = (op, error) => {
  const status = statusOf(error);
  if (status === 409 && op.kind === "create") return "done";
  if (status === 404 && op.kind !== "gateway") return "done";
  if (status === 401 && op.kind !== "gateway") return "retry";
  if (!status || status === 429 || status >= 500) return "retry";
  return "dropped";
};

const scheduleRetry = (op) => {
  clearTimeout(retryTimer);
  retryTimer = setTimeout(pump, Math.min(MAX_DELAY, 1000 * 2 ** op.attempts));
};

async function pump() {
  if (sending || !storeId) return;
  if (!queue.length) {
    dispatch(syncSucceeded());
    return;
  }
  sending = true;
  dispatch(syncStarted());
  const owner = storeId;
  while (queue.length && owner === storeId) {
    const op = queue[0];
    op.sending = true;
    try {
      await perform(op);
      queue.shift();
    } catch (error) {
      op.sending = false;
      op.attempts = (op.attempts ?? 0) + 1;
      const result = op.attempts >= MAX_ATTEMPTS ? "dropped" : outcome(op, error);
      if (result === "retry") {
        sending = false;
        if (op.attempts > 1) dispatch(syncFailed());
        scheduleRetry(op);
        return;
      }
      queue.shift();
      if (result === "dropped") {
        console.error(`Could not save ${op.kind} ${op.tableId ?? op.action} ${op.id ?? ""}`, error);
        if (op.kind === "create") dispatch(rowDropped({ tableId: op.tableId, id: op.id }));
        dispatch(syncFailed());
      }
    }
    if (owner === storeId) persist();
  }
  sending = false;
  if (owner === storeId) dispatch(queue.length ? syncFailed() : syncSucceeded());
}

const pendingFor = (op) => queue.filter((entry) => !entry.sending && entry.tableId === op.tableId && entry.id === op.id);

const merge = (op) => {
  const pending = pendingFor(op);
  if (op.kind === "put") {
    const target = pending.find((entry) => entry.kind === "put");
    if (target) target.data = op.data;
    return Boolean(target);
  }
  if (op.kind === "update") {
    const target = pending.find((entry) => entry.kind === "create" || entry.kind === "update");
    if (!target) return false;
    target.data = target.kind === "create" ? { ...target.data, ...op.data } : op.data;
    return true;
  }
  if (op.kind === "delete" && pending.some((entry) => entry.kind === "create")) {
    queue = queue.filter((entry) => !pending.includes(entry));
    return true;
  }
  return false;
};

export const enqueue = (op) => {
  if (!storeId) return;
  if (op.kind === "gateway" || !merge(op)) queue.push(op);
  persist();
  pump();
};

export const retryNow = () => {
  clearTimeout(retryTimer);
  queue.forEach((op) => {
    op.attempts = 0;
  });
  pump();
};

export const startOutbox = (options) => {
  clearTimeout(retryTimer);
  storeId = options.storeId;
  outboxKey = options.key;
  dispatch = options.dispatch;
  queue = restore().map((op) => ({ ...op, sending: false }));
  sending = false;
  pump();
};

export const stopOutbox = () => {
  clearTimeout(retryTimer);
  storeId = null;
  queue = [];
};

window.addEventListener("online", retryNow);
