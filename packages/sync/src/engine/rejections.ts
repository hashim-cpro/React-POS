import type { SqlExecutor } from "../storage/types.ts";

export interface Rejection {
  id: string;
  table: string;
  rowId: string;
  problems: string[];
  createdAt: string;
}

export const storeRejection = async (tx: SqlExecutor, rejection: Rejection): Promise<void> => {
  await tx.exec(`INSERT INTO "_rejections" ("id", "tableName", "rowId", "createdAt") VALUES (?, ?, ?, ?)`, [
    rejection.id,
    rejection.table,
    rejection.rowId,
    rejection.createdAt,
  ]);
  for (const [position, message] of rejection.problems.entries()) {
    await tx.exec(`INSERT INTO "_rejection_problems" ("rejectionId", "position", "message") VALUES (?, ?, ?)`, [rejection.id, position, message]);
  }
};

export const listRejections = async (executor: SqlExecutor): Promise<Rejection[]> => {
  const rejections = await executor.exec<{ id: string; tableName: string; rowId: string; createdAt: string }>(
    `SELECT "id", "tableName", "rowId", "createdAt" FROM "_rejections" ORDER BY "createdAt", "id"`,
  );
  const problems = await executor.exec<{ rejectionId: string; message: string }>(
    `SELECT "rejectionId", "message" FROM "_rejection_problems" ORDER BY "rejectionId", "position"`,
  );
  return rejections.map((rejection) => ({
    id: rejection.id,
    table: rejection.tableName,
    rowId: rejection.rowId,
    createdAt: rejection.createdAt,
    problems: problems.filter((problem) => problem.rejectionId === rejection.id).map((problem) => problem.message),
  }));
};

export const deleteRejection = async (tx: SqlExecutor, id: string): Promise<void> => {
  await tx.exec(`DELETE FROM "_rejection_problems" WHERE "rejectionId" = ?`, [id]);
  await tx.exec(`DELETE FROM "_rejections" WHERE "id" = ?`, [id]);
};
