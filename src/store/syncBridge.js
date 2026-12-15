import { initialPermissions } from "../../backend/functions/gateway/src/policy.js";
import { appwriteConfig, account, realtime, tablesDB } from "../services/appwrite";
import { callGateway } from "../services/gateway";
import { configDoc, createAppwriteTransport, createLocalStorage, createSyncEngine, RECORD_TABLE_IDS } from "../sync";
import { storeConfigLoaded, storeDataChanged, userPrefsLoaded } from "./remoteActions";
import { syncStatusChanged, syncStopped } from "./syncSlice";

export const CONFIG_KEYS = ["fields", "expenses"];
export const PREFS_DOC = "prefs";
export const CONFIG_DOCS = CONFIG_KEYS.map(configDoc);

const engines = { account: null, store: null };
const seenDocs = new Map();
const seenTables = new Map();
let dispatch = () => undefined;
let transport = null;
let quietDocs = 0;

const transportFor = () => {
  transport ??= createAppwriteTransport({ tablesDB, realtime, account, databaseId: appwriteConfig.databaseId, callGateway, permissionsFor: initialPermissions });
  return transport;
};

const activeEngines = () => Object.values(engines).filter(Boolean);

const presentValues = (values) => values.filter((value) => value != null);

const earliest = (values) => (presentValues(values).length ? Math.min(...presentValues(values)) : null);

const latest = (values) => (presentValues(values).length ? Math.max(...presentValues(values)) : null);

const combinedStatus = () => {
  const statuses = activeEngines().map((engine) => engine.getSnapshot().status);
  const lead = engines.store?.getSnapshot().status ?? statuses[0];
  if (!lead) return null;
  return {
    phase: lead.phase,
    pending: statuses.reduce((total, status) => total + status.pending, 0),
    sending: statuses.some((status) => status.sending),
    refreshing: statuses.some((status) => status.refreshing),
    paused: statuses.find((status) => status.paused)?.paused ?? null,
    connected: lead.connected,
    loadError: lead.loadError,
    lastError: statuses.find((status) => status.lastError)?.lastError ?? null,
    lastSavedAt: latest(statuses.map((status) => status.lastSavedAt)),
    syncedAt: lead.syncedAt,
    nextRetryAt: earliest(statuses.map((status) => status.nextRetryAt)),
    issues: statuses.flatMap((status) => status.issues),
  };
};

const publishStatus = () => {
  const status = combinedStatus();
  dispatch(status ? syncStatusChanged(status) : syncStopped());
};

const changedTables = (tables) => {
  const changed = Object.fromEntries(Object.entries(tables).filter(([table, records]) => seenTables.get(table) !== records));
  Object.entries(changed).forEach(([table, records]) => seenTables.set(table, records));
  return changed;
};

const changedDocs = (docs, status) => {
  if (!status.syncedAt) return {};
  const changed = Object.fromEntries(Object.entries(docs).filter(([doc, value]) => seenDocs.get(doc) !== value));
  Object.entries(changed).forEach(([doc, value]) => seenDocs.set(doc, value));
  return quietDocs ? {} : changed;
};

const configPayload = (docs) =>
  Object.fromEntries(CONFIG_KEYS.filter((key) => configDoc(key) in docs).map((key) => [key, docs[configDoc(key)]?.value ?? null]));

const publishView = ({ view, status }) => {
  const tables = changedTables(view.tables);
  if (Object.keys(tables).length) dispatch(storeDataChanged(tables));
  const docs = changedDocs(view.docs, status);
  if (PREFS_DOC in docs) dispatch(userPrefsLoaded(docs[PREFS_DOC] ?? {}));
  const config = configPayload(docs);
  if (Object.keys(config).length) dispatch(storeConfigLoaded(config));
};

const onSnapshot = (snapshot) => {
  publishView(snapshot);
  publishStatus();
};

const launch = (key, options) => {
  engines[key]?.stop();
  const engine = createSyncEngine({ transport: transportFor(), storage: createLocalStorage(), ...options });
  engines[key] = engine;
  engine.subscribe((snapshot) => engines[key] === engine && onSnapshot(snapshot));
  engine.start();
  return engine;
};

const halt = (key) => {
  const engine = engines[key];
  if (!engine) return;
  engines[key] = null;
  engine.stop();
  publishStatus();
};

const firstLoad = (engine) =>
  new Promise((resolve) => {
    const check = ({ status }) => {
      if (status.phase !== "ready" && status.phase !== "error") return;
      unsubscribe();
      resolve(status);
    };
    const unsubscribe = engine.subscribe(check);
    check(engine.getSnapshot());
  });

export const connectSync = (store) => {
  dispatch = store.dispatch;
  const nudge = () => activeEngines().forEach((engine) => engine.nudge());
  window.addEventListener("online", nudge);
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && nudge());
};

export const startAccountSync = (userId) => {
  if (engines.account) return;
  seenDocs.delete(PREFS_DOC);
  launch("account", { scope: { userId }, docs: [PREFS_DOC] });
};

export const startStoreSync = ({ userId, storeId }) => {
  CONFIG_DOCS.forEach((doc) => seenDocs.delete(doc));
  seenTables.clear();
  return firstLoad(launch("store", { scope: { userId, storeId }, tables: RECORD_TABLE_IDS, docs: CONFIG_DOCS, permissionsFor: initialPermissions }));
};

export const stopStoreSync = () => halt("store");

export const stopAllSync = () => Object.keys(engines).forEach(halt);

export const storeSync = () => engines.store;

export const docValue = (key, doc) => engines[key]?.getSnapshot().view.docs[doc];

export const changeDocQuietly = (key, doc, changes) => {
  const engine = engines[key];
  if (!engine) return;
  quietDocs += 1;
  try {
    engine.changeDoc(doc, changes);
  } finally {
    quietDocs -= 1;
  }
  seenDocs.set(doc, engine.getSnapshot().view.docs[doc]);
};

const ownerOf = (issueId) => activeEngines().find((engine) => engine.getSnapshot().status.issues.some((issue) => issue.id === issueId));

export const retrySync = (issueId) => (issueId ? [ownerOf(issueId)].filter(Boolean) : activeEngines()).forEach((engine) => engine.retry(issueId));

export const discardSyncIssue = (issueId) => ownerOf(issueId)?.discard(issueId);
