import { Channel, Query } from "appwrite";
import { statusOf } from "./errors";
import { CONFIG_TABLE } from "./schema";

const PAGE_SIZE = 500;
const PREFS_DOC = "prefs";
const CONFIG_PREFIX = "config:";

export const configDoc = (key) => `${CONFIG_PREFIX}${key}`;

const configKeyOf = (doc) => doc.slice(CONFIG_PREFIX.length);

const configRowId = (key, storeId) => `${key}_${storeId}`;

const parseConfig = (row) => {
  try {
    return { value: JSON.parse(row.data) };
  } catch {
    return { value: null };
  }
};

const isDeleteEvent = (events) => events.some((name) => name.endsWith(".delete"));

export const createAppwriteTransport = ({ tablesDB, realtime, account, databaseId, callGateway, permissionsFor }) => {
  const at = (tableId, rowId) => ({ databaseId, tableId, rowId });
  const connection = { open: new Set(), close: new Set() };
  realtime.onOpen(() => connection.open.forEach((listener) => listener()));
  realtime.onClose(() => connection.close.forEach((listener) => listener()));

  const list = async (tableId, scope) => {
    const rows = [];
    for (;;) {
      const cursor = rows.at(-1)?.$id;
      const queries = [Query.equal("storeId", scope.storeId), Query.orderAsc("$id"), Query.limit(PAGE_SIZE), ...(cursor ? [Query.cursorAfter(cursor)] : [])];
      const page = await tablesDB.listRows({ databaseId, tableId, queries });
      rows.push(...page.rows);
      if (page.rows.length < PAGE_SIZE) return rows;
    }
  };

  const get = (tableId, rowId) => tablesDB.getRow(at(tableId, rowId));

  const create = (tableId, rowId, data, permissions) => tablesDB.createRow({ ...at(tableId, rowId), data, permissions });

  const update = (tableId, rowId, data) => tablesDB.updateRow({ ...at(tableId, rowId), data });

  const remove = (tableId, rowId) => tablesDB.deleteRow(at(tableId, rowId));

  const loadConfig = async (key, scope) => {
    try {
      return parseConfig(await get(CONFIG_TABLE, configRowId(key, scope.storeId)));
    } catch (error) {
      if (statusOf(error) === 404) return { value: null };
      throw error;
    }
  };

  const saveConfig = async (key, doc, scope) => {
    const rowId = configRowId(key, scope.storeId);
    const data = JSON.stringify(doc.value ?? null);
    try {
      await update(CONFIG_TABLE, rowId, { data });
    } catch (error) {
      if (statusOf(error) !== 404) throw error;
      await create(CONFIG_TABLE, rowId, { storeId: scope.storeId, key, data }, permissionsFor(CONFIG_TABLE, scope.storeId));
    }
  };

  const loadDoc = (doc, scope) => (doc === PREFS_DOC ? account.getPrefs() : loadConfig(configKeyOf(doc), scope));

  const saveDoc = (doc, value, scope) => (doc === PREFS_DOC ? account.updatePrefs({ prefs: value }) : saveConfig(configKeyOf(doc), value, scope));

  const channelsFor = ({ tables, docs }) => [
    ...tables.map((tableId) => Channel.tablesdb(databaseId).table(tableId).row()),
    ...(docs.some((doc) => doc.startsWith(CONFIG_PREFIX)) ? [Channel.tablesdb(databaseId).table(CONFIG_TABLE).row()] : []),
    ...(docs.includes(PREFS_DOC) ? ["account"] : []),
  ];

  const route = ({ docs, scope }, handlers) => (event) => {
    const payload = event.payload;
    if (event.channels?.includes("account") && docs.includes(PREFS_DOC) && event.events.some((name) => name.endsWith(".prefs"))) {
      account.getPrefs().then((prefs) => handlers.onDoc(PREFS_DOC, prefs), () => undefined);
      return;
    }
    if (!payload?.$tableId) return;
    if (payload.$tableId === CONFIG_TABLE) {
      const doc = configDoc(payload.key);
      if (payload.storeId === scope.storeId && docs.includes(doc) && !isDeleteEvent(event.events)) handlers.onDoc(doc, parseConfig(payload));
      return;
    }
    handlers.onRow(payload.$tableId, payload, isDeleteEvent(event.events));
  };

  const subscribe = (target, handlers) => {
    const channels = channelsFor(target);
    if (!channels.length) return () => undefined;
    connection.open.add(handlers.onOpen);
    connection.close.add(handlers.onClose);
    const subscription = realtime.subscribe(channels, route(target, handlers));
    return () => {
      connection.open.delete(handlers.onOpen);
      connection.close.delete(handlers.onClose);
      Promise.resolve(subscription).then((active) => active?.unsubscribe?.() ?? active?.close?.(), () => undefined);
    };
  };

  const checkSession = () => account.get().then(() => true, () => false);

  const call = (action, input) => callGateway(action, input);

  return { list, get, create, update, remove, call, loadDoc, saveDoc, subscribe, checkSession };
};
