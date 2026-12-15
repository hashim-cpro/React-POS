import { applyCreated, applyDeleted } from "../../../backend/functions/gateway/src/effects.js";
import { COLUMNS } from "../schema";

export const STORE_ID = "store1";
export const USER_ID = "user1";

const EFFECT_TABLES = ["sales", "purchases", "stock_moves"];
const TEXT_TYPES = ["varchar", "text", "mediumtext", "string"];

export const httpError = (code, type = "general_error") => Object.assign(new Error(`${type} (${code})`), { code, type });

export const offlineError = () => new TypeError("Failed to fetch");

const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));

const columnProblem = (column, value) => {
  if (value === null) return column.required ? "required" : null;
  if (column.elements?.length) return column.elements.includes(value) ? null : "enum";
  if (TEXT_TYPES.includes(column.type)) return typeof value === "string" && (!column.size || value.length <= column.size) ? null : "text";
  if (column.type === "integer") return Number.isInteger(value) ? null : "integer";
  if (column.type === "double") return Number.isFinite(value) ? null : "double";
  if (column.type === "boolean") return typeof value === "boolean" ? null : "boolean";
  if (column.type === "datetime") return typeof value === "string" && !Number.isNaN(Date.parse(value)) ? null : "datetime";
  return "type";
};

export const createFakeServer = () => {
  const tables = new Map();
  const docs = new Map([["prefs", {}]]);
  const subscribers = new Set();
  const pendingEvents = [];
  const writes = [];
  const calls = new Map();
  const failures = [];
  let tick = 0;
  let offline = false;
  let connected = true;
  let sessionValid = true;
  let gatewayAuto = true;
  let rejectCreates = () => false;

  const stamp = () => {
    tick += 1;
    return new Date(Date.UTC(2026, 0, 1) + tick).toISOString();
  };

  const rowsOf = (table) => {
    if (!tables.has(table)) tables.set(table, new Map());
    return tables.get(table);
  };

  const emit = (table, row, deleted) => {
    if (!connected) return;
    subscribers.forEach((handlers) => {
      if (!handlers.tables.includes(table)) return;
      handlers.onRow(table, clone(row), deleted);
    });
  };

  const emitDoc = (doc, value) => {
    if (!connected) return;
    subscribers.forEach((handlers) => {
      if (handlers.docs.includes(doc)) handlers.onDoc(doc, clone(value));
    });
  };

  const validate = (table, data, { partial }) => {
    const columns = COLUMNS[table];
    const problems = Object.entries(data)
      .map(([key, value]) => (columns[key] ? columnProblem(columns[key], value) && key : key))
      .filter(Boolean);
    if (!partial) {
      Object.values(columns)
        .filter((column) => column.required && data[column.key] == null)
        .forEach((column) => problems.push(column.key));
    }
    if (problems.length) throw httpError(400, `row_invalid_structure:${problems.join(",")}`);
  };

  const gate = (operation, detail) => {
    if (offline) throw offlineError();
    const index = failures.findIndex((entry) => entry.match(operation, detail));
    if (index !== -1) {
      const failure = failures[index];
      if (--failure.times <= 0) failures.splice(index, 1);
      throw failure.error();
    }
  };

  const writeRow = (table, id, data) => {
    const rows = rowsOf(table);
    const existing = rows.get(id);
    const row = { ...existing, ...clone(data), $id: id, $tableId: table, $createdAt: existing?.$createdAt ?? stamp(), $updatedAt: stamp() };
    rows.set(id, row);
    emit(table, row, false);
    return row;
  };

  const serverRows = {
    get: async (table, id) => clone(rowsOf(table).get(id)) ?? null,
    list: async (table, filters) => [...rowsOf(table).values()].filter((row) => Object.entries(filters).every(([key, value]) => row[key] === value)).map(clone),
    find: async (table, filters) => (await serverRows.list(table, filters))[0] ?? null,
    create: async (table, data, _permissions, id = `srv${stamp().replace(/\D/g, "")}`) => clone(writeRow(table, id, { createdBy: null, ...data })),
    update: async (table, id, data) => clone(writeRow(table, id, data)),
    remove: async (table, id) => {
      const row = rowsOf(table).get(id);
      if (!row) return null;
      rowsOf(table).delete(id);
      emit(table, row, true);
      return row;
    },
    adjust: async (table, id, column, delta) => {
      const row = rowsOf(table).get(id);
      if (!row || !delta) return null;
      return clone(writeRow(table, id, { [column]: Math.round(((row[column] ?? 0) + delta) * 1e6) / 1e6 }));
    },
  };

  const runGateway = async ({ type, table, row }) => {
    if (type === "create") {
      if (!rowsOf(table).has(row.$id)) return;
      if (rejectCreates(table, row)) {
        await serverRows.remove(table, row.$id);
        return;
      }
      const changes = EFFECT_TABLES.includes(table) ? await applyCreated(serverRows, table, row, USER_ID) : {};
      await serverRows.update(table, row.$id, { ...changes, createdBy: USER_ID });
    }
    if (type === "delete" && EFFECT_TABLES.includes(table)) await applyDeleted(serverRows, table, row);
  };

  const queueGateway = (event) => {
    pendingEvents.push(event);
    if (gatewayAuto) queueMicrotask(processGateway);
  };

  async function processGateway() {
    while (pendingEvents.length) await runGateway(pendingEvents.shift());
  }

  const transport = {
    list: async (table, scope) => {
      gate("list", { table });
      return [...rowsOf(table).values()].filter((row) => row.storeId === scope.storeId).map(clone);
    },
    get: async (table, id) => {
      gate("get", { table, id });
      const row = rowsOf(table).get(id);
      if (!row) throw httpError(404, "row_not_found");
      return clone(row);
    },
    create: async (table, id, data) => {
      writes.push({ type: "create", table, id, data: clone(data) });
      gate("create", { table, id, data });
      if (!sessionValid) throw httpError(401, "user_unauthorized");
      if (rowsOf(table).has(id)) throw httpError(409, "row_already_exists");
      validate(table, data, { partial: false });
      const row = writeRow(table, id, { createdBy: null, ...data });
      queueGateway({ type: "create", table, row: clone(row) });
      return clone(row);
    },
    update: async (table, id, data) => {
      writes.push({ type: "update", table, id, data: clone(data) });
      gate("update", { table, id, data });
      if (!sessionValid) throw httpError(401, "user_unauthorized");
      if (!rowsOf(table).has(id)) throw httpError(404, "row_not_found");
      validate(table, data, { partial: true });
      return clone(writeRow(table, id, data));
    },
    remove: async (table, id) => {
      writes.push({ type: "delete", table, id });
      gate("delete", { table, id });
      if (!sessionValid) throw httpError(401, "user_unauthorized");
      const row = await serverRows.remove(table, id);
      if (!row) throw httpError(404, "row_not_found");
      queueGateway({ type: "delete", table, row: clone(row) });
    },
    call: async (action, input) => {
      writes.push({ type: "call", action, input: clone(input) });
      gate("call", { action, input });
      if (calls.has(input.requestId)) return calls.get(input.requestId);
      const sale = rowsOf("sales").get(input.saleId);
      if (!sale) throw Object.assign(new Error("sale_not_found"), { code: "sale_not_found", status: 404 });
      const payments = [...JSON.parse(sale.payments ?? "[]"), { method: "cash", amount: input.amount, requestId: input.requestId }];
      const due = Math.max(0, (sale.due ?? 0) - input.amount);
      writeRow("sales", sale.$id, { payments: JSON.stringify(payments), due });
      if (sale.partyId) await serverRows.adjust("parties", sale.partyId, "balance", -input.amount);
      const result = { saleId: sale.$id, due };
      calls.set(input.requestId, result);
      return result;
    },
    loadDoc: async (doc) => {
      gate("loadDoc", { doc });
      return clone(docs.get(doc) ?? {});
    },
    saveDoc: async (doc, value) => {
      writes.push({ type: "doc", doc, value: clone(value) });
      gate("saveDoc", { doc, value });
      docs.set(doc, clone(value));
      emitDoc(doc, value);
    },
    subscribe: (target, handlers) => {
      const entry = { ...target, ...handlers };
      subscribers.add(entry);
      if (connected) handlers.onOpen();
      return () => subscribers.delete(entry);
    },
    checkSession: async () => {
      if (offline) throw offlineError();
      return sessionValid;
    },
  };

  return {
    transport,
    writes,
    seed: (table, data, id) => writeRow(table, id, { storeId: STORE_ID, createdBy: USER_ID, ...data }),
    row: (table, id) => clone(rowsOf(table).get(id)),
    rows: (table) => [...rowsOf(table).values()].map(clone),
    doc: (doc) => clone(docs.get(doc)),
    setDoc: (doc, value) => {
      docs.set(doc, clone(value));
      emitDoc(doc, value);
    },
    remoteUpdate: (table, id, data) => writeRow(table, id, data),
    remoteDelete: (table, id) => serverRows.remove(table, id),
    fail: (match, error, times = 1) => failures.push({ match, error, times }),
    setOffline: (value) => {
      offline = value;
    },
    setSession: (value) => {
      sessionValid = value;
    },
    setGatewayAuto: (value) => {
      gatewayAuto = value;
    },
    rejectCreatesWhen: (predicate) => {
      rejectCreates = predicate;
    },
    processGateway,
    deliver: emit,
    disconnect: () => {
      connected = false;
      subscribers.forEach((handlers) => handlers.onClose());
    },
    reconnect: () => {
      connected = true;
      subscribers.forEach((handlers) => handlers.onOpen());
    },
  };
};
