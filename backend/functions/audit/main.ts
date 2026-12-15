import { ID } from "node-appwrite";
import { type FunctionContext, databaseId, tablesFor } from "../shared/runtime.ts";
import { auditEntryFor } from "./audit.ts";

export default async ({ req, res, error }: FunctionContext) => {
  const row = (req.bodyJson ?? {}) as Record<string, unknown>;
  const entry = auditEntryFor(req.headers["x-appwrite-event"], row, typeof row["createdBy"] === "string" ? row["createdBy"] : null);
  if (!entry) return res.json({ skipped: true });
  try {
    const now = new Date().toISOString();
    await tablesFor(req).createRow({
      databaseId: databaseId(),
      tableId: "audit_log",
      rowId: ID.unique(),
      data: { ...entry, createdAt: now, updatedAt: now },
    });
    return res.json({ recorded: true });
  } catch (problem) {
    error(String(problem));
    return res.json({ recorded: false }, 500);
  }
};
