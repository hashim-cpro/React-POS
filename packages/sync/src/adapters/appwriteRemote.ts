import { AppwriteException, Channel, ExecutionStatus, Functions, Query, Realtime, TablesDB, type Client, type Models } from "appwrite";
import type { Row } from "../manifest/index.ts";
import { RemoteRejection } from "../remote/RemoteRejection.ts";
import type { DocumentResult, PullFilter, Remote } from "../remote/types.ts";

export interface AppwriteRemoteOptions {
  client: Client;
  databaseId: string;
  postDocumentFunctionId: string;
}

const CHILD_PAGE = 500;
const REJECTED_STATUS = 400;
const CONFLICT_STATUS = 409;

type Cell = Row[string];

const isCell = (value: unknown): value is Cell =>
  value === null || typeof value === "string" || typeof value === "number" || typeof value === "boolean";

const fromRemote = (row: Models.Row): Row => {
  const fields = Object.entries(row).filter(([name, value]) => !name.startsWith("$") && isCell(value)) as [string, Cell][];
  const result: Row = Object.fromEntries(fields);
  return { ...result, id: row.$id, createdAt: result.createdAt ?? row.$createdAt, updatedAt: result.updatedAt ?? row.$updatedAt };
};

const toRemote = (row: Row): { rowId: string; data: Row } => {
  const { id, ...data } = row;
  return { rowId: String(id), data };
};

const filterQuery = (filter: PullFilter): string =>
  filter.kind === "isNull" ? Query.isNull(filter.column) : Query.greaterThanEqual(filter.column, filter.value);

const encodeCursor = (row: Models.Row): string => JSON.stringify([row.$updatedAt, row.$id]);

const cursorQuery = (cursor: string): string => {
  const [updatedAt, id] = JSON.parse(cursor) as [string, string];
  return Query.or([Query.greaterThan("$updatedAt", updatedAt), Query.and([Query.equal("$updatedAt", updatedAt), Query.greaterThan("$id", id)])]);
};

const rejectInvalid = async (work: () => Promise<unknown>, tolerateConflict = false): Promise<void> => {
  try {
    await work();
  } catch (error) {
    if (error instanceof AppwriteException && tolerateConflict && error.code === CONFLICT_STATUS) return;
    if (error instanceof AppwriteException && error.code === REJECTED_STATUS) throw new RemoteRejection([error.message]);
    throw error;
  }
};

const documentResult = (execution: Models.Execution): DocumentResult => {
  if (execution.status !== ExecutionStatus.Completed || execution.responseStatusCode >= 500) {
    throw new Error(execution.errors || `post-document failed with status ${execution.responseStatusCode}`);
  }
  const body = JSON.parse(execution.responseBody || "{}") as { accepted?: boolean; problems?: string[] };
  if (body.accepted) return { accepted: true };
  return { accepted: false, problems: body.problems?.length ? body.problems : [`post-document returned ${execution.responseStatusCode}`] };
};

const changedTable = (event: { channels: string[]; payload: unknown }, tables: readonly string[]): string | undefined => {
  const payload = event.payload as { $tableId?: unknown } | null;
  if (payload && typeof payload.$tableId === "string") return payload.$tableId;
  return tables.find((table) => event.channels.some((channel) => channel.includes(`.tables.${table}.`)));
};

export const createAppwriteRemote = ({ client, databaseId, postDocumentFunctionId }: AppwriteRemoteOptions): Remote => {
  const tablesDb = new TablesDB(client);
  const functions = new Functions(client);
  let realtime: Realtime | undefined;

  return {
    async pull({ table, cursor, filters, limit }) {
      const queries = [
        ...filters.map(filterQuery),
        ...(cursor ? [cursorQuery(cursor)] : []),
        Query.orderAsc("$updatedAt"),
        Query.orderAsc("$id"),
        Query.limit(limit),
      ];
      const { rows } = await tablesDb.listRows({ databaseId, tableId: table, queries, total: false });
      const last = rows.at(-1);
      return { rows: rows.map(fromRemote), cursor: last ? encodeCursor(last) : cursor };
    },

    async pullChildren({ table, column, parentIds }) {
      const found: Row[] = [];
      let after: string | undefined;
      for (;;) {
        const queries = [Query.equal(column, [...parentIds]), Query.orderAsc("$id"), Query.limit(CHILD_PAGE), ...(after ? [Query.cursorAfter(after)] : [])];
        const { rows } = await tablesDb.listRows({ databaseId, tableId: table, queries, total: false });
        found.push(...rows.map(fromRemote));
        after = rows.at(-1)?.$id;
        if (rows.length < CHILD_PAGE) return found;
      }
    },

    upsert: (table, row) => rejectInvalid(() => tablesDb.upsertRow({ databaseId, tableId: table, ...toRemote(row) })),

    create: (table, row) => rejectInvalid(() => tablesDb.createRow({ databaseId, tableId: table, ...toRemote(row) }), true),

    async postDocument(post) {
      const execution = await functions.createExecution({ functionId: postDocumentFunctionId, body: JSON.stringify(post), async: false });
      return documentResult(execution);
    },

    subscribe(tables, onChange) {
      realtime ??= new Realtime(client);
      const channels = tables.map((table) => Channel.tablesdb(databaseId).table(table).row());
      const subscription = realtime.subscribe(channels, (event) => {
        const table = changedTable(event, tables);
        if (table) onChange(table);
      });
      return () => {
        void subscription.then((active) => active.unsubscribe());
      };
    },
  };
};
