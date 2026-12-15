import type { Row, Table } from "../manifest/index.ts";
import { RemoteRejection } from "../remote/RemoteRejection.ts";
import { quote } from "../storage/sqlNames.ts";
import { REJECTIONS_TABLE, type EngineContext } from "./context.ts";
import { dropEntry, nextEntry, recordFailure, type OutboxEntry } from "./outbox.ts";
import { discardDocument, markAccepted } from "./provisional.ts";
import { storeRejection } from "./rejections.ts";
import { errorMessage } from "../util/errorMessage.ts";

export const createPush = (context: EngineContext) => {
  const { catalog, rows, storage, remote } = context;

  const documentChildren = async (table: Table, id: string): Promise<Record<string, Row[]>> => {
    const entries = await Promise.all(
      catalog.children(table).map(async (child) => [child.name, await rows.select(storage, child, { where: { [catalog.parentColumn(child)]: id }, includeDeleted: true })] as const),
    );
    return Object.fromEntries(entries);
  };

  const reject = async (entry: OutboxEntry, problems: string[]): Promise<void> => {
    const table = catalog.table(entry.tableName);
    const touched = await storage.transaction(async (tx) => {
      if (entry.kind === "document" && catalog.has(table, "status")) {
        await tx.exec(`UPDATE ${quote(table.name)} SET "status" = 'rejected' WHERE "id" = ?`, [entry.rowId]);
      }
      const discarded = entry.kind === "document" ? await discardDocument(tx, table.name, entry.rowId) : [];
      await storeRejection(tx, { id: context.createId(), table: table.name, rowId: entry.rowId, problems, createdAt: context.now() });
      await dropEntry(tx, entry.seq);
      return discarded;
    });
    context.notify([table.name, REJECTIONS_TABLE, ...touched]);
  };

  const send = async (entry: OutboxEntry): Promise<void> => {
    const table = catalog.table(entry.tableName);
    const row = await rows.read(storage, table, entry.rowId);
    if (!row) return;
    if (entry.kind === "upsert") return remote.upsert(table.name, row);
    if (entry.kind === "create") return remote.create(table.name, row);
    const result = await remote.postDocument({ table: table.name, header: row, children: await documentChildren(table, entry.rowId) });
    if (!result.accepted) throw new RemoteRejection(result.problems);
    await markAccepted(storage, table.name, entry.rowId);
  };

  return async (): Promise<boolean> => {
    let reached = false;
    for (let entry = await nextEntry(storage); entry; entry = await nextEntry(storage)) {
      try {
        await send(entry);
        reached = true;
        await dropEntry(storage, entry.seq);
      } catch (error) {
        if (error instanceof RemoteRejection) {
          reached = true;
          await reject(entry, error.problems);
          continue;
        }
        await recordFailure(storage, entry.seq, errorMessage(error));
        throw error;
      }
    }
    return reached;
  };
};
