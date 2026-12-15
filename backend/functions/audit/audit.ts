export type AuditAction = "create" | "update" | "delete";

export interface AuditEntry {
  tableName: string;
  rowId: string;
  action: AuditAction;
  staffId: string | null;
  summary: string;
}

const EVENT = /^databases\.[^.]+\.tables\.([^.]+)\.rows\.([^.]+)\.(create|update|delete)$/;

export const UNAUDITED_TABLES: readonly string[] = ["audit_log", "vouchers", "voucher_lines", "stock_movements"];

const SUMMARY_COLUMNS: readonly string[] = ["number", "name", "total", "amount", "status"];

const summarize = (row: Record<string, unknown>): string =>
  SUMMARY_COLUMNS.filter((key) => row[key] !== undefined && row[key] !== null)
    .map((key) => `${key}: ${String(row[key])}`)
    .join(", ")
    .slice(0, 500);

export const auditEntryFor = (event: string | undefined, row: Record<string, unknown>, staffId: string | null): AuditEntry | null => {
  const match = event ? EVENT.exec(event) : null;
  if (!match) return null;
  const [, tableName = "", rowId = "", action = "create"] = match;
  if (UNAUDITED_TABLES.includes(tableName)) return null;
  return { tableName, rowId, action: action as AuditAction, staffId, summary: summarize(row) };
};
