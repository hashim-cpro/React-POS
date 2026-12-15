import type { Row } from "../manifest/index.ts";
import { matchesFilters } from "../engine/scope.ts";
import type { DocumentPost, Remote } from "../remote/types.ts";

interface Stored {
  row: Row;
  seq: number;
}

export interface FakeServer {
  write(table: string, row: Row): void;
  rows(table: string): Row[];
  get(table: string, id: string): Row | undefined;
}

export interface FakeRemoteOptions {
  validateDocument?: (post: DocumentPost, server: FakeServer) => string[];
  onDocumentAccepted?: (post: DocumentPost, server: FakeServer) => void;
}

export interface FakeRemote extends Remote, FakeServer {
  setOffline(offline: boolean): void;
  failNext(count?: number, message?: string): void;
  setRealtime(enabled: boolean): void;
  calls(): Readonly<Record<string, number>>;
}

export const createFakeRemote = (options: FakeRemoteOptions = {}): FakeRemote => {
  const tables = new Map<string, Map<string, Stored>>();
  const listeners = new Set<{ tables: ReadonlySet<string>; onChange: (table: string) => void }>();
  const counts: Record<string, number> = {};
  let seq = 0;
  let offline = false;
  let failures: string[] = [];
  let realtime = true;

  const table = (name: string) => {
    const found = tables.get(name) ?? new Map<string, Stored>();
    tables.set(name, found);
    return found;
  };

  const announce = (name: string) => {
    if (!realtime) return;
    for (const listener of [...listeners]) {
      if (listener.tables.has(name)) queueMicrotask(() => listener.onChange(name));
    }
  };

  const write = (name: string, row: Row) => {
    seq += 1;
    table(name).set(String(row.id), { row: { ...row }, seq });
    announce(name);
  };

  const server: FakeServer = {
    write,
    rows: (name) => [...table(name).values()].sort((a, b) => a.seq - b.seq).map((stored) => ({ ...stored.row })),
    get: (name, id) => {
      const stored = table(name).get(id);
      return stored ? { ...stored.row } : undefined;
    },
  };

  const call = async (name: string): Promise<void> => {
    counts[name] = (counts[name] ?? 0) + 1;
    await Promise.resolve();
    if (offline) throw new Error("The server cannot be reached");
    const failure = failures.shift();
    if (failure !== undefined) throw new Error(failure);
  };

  return {
    ...server,
    setOffline: (value) => {
      offline = value;
    },
    failNext: (count = 1, message = "Injected failure") => {
      failures = [...failures, ...Array.from({ length: count }, () => message)];
    },
    setRealtime: (enabled) => {
      realtime = enabled;
    },
    calls: () => ({ ...counts }),

    async pull({ table: name, cursor, filters, limit }) {
      await call("pull");
      const after = cursor === null ? 0 : Number(cursor);
      const page = [...table(name).values()]
        .filter((stored) => stored.seq > after && matchesFilters(stored.row, filters))
        .sort((a, b) => a.seq - b.seq)
        .slice(0, limit);
      const last = page.at(-1);
      return { rows: page.map((stored) => ({ ...stored.row })), cursor: last ? String(last.seq) : cursor };
    },

    async pullChildren({ table: name, column, parentIds }) {
      await call("pullChildren");
      const wanted = new Set(parentIds);
      return server.rows(name).filter((row) => wanted.has(String(row[column])));
    },

    async upsert(name, row) {
      await call("upsert");
      write(name, row);
    },

    async create(name, row) {
      await call("create");
      if (!table(name).has(String(row.id))) write(name, row);
    },

    async postDocument(post) {
      await call("postDocument");
      if (table(post.table).has(String(post.header.id))) return { accepted: true };
      const problems = options.validateDocument?.(post, server) ?? [];
      if (problems.length) return { accepted: false, problems };
      write(post.table, post.header);
      for (const [name, rows] of Object.entries(post.children)) for (const row of rows) write(name, row);
      options.onDocumentAccepted?.(post, server);
      return { accepted: true };
    },

    subscribe(names, onChange) {
      const listener = { tables: new Set(names), onChange };
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};
