import type { PostableDocument } from "@orderup/domain";
import type { Row } from "../shared/store.ts";

export const DOCUMENT_CHILDREN: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  sales: { sale_lines: "lines", sale_tenders: "tenders" },
  sale_returns: { sale_return_lines: "lines" },
  purchases: { purchase_lines: "lines", purchase_tenders: "tenders" },
  purchase_returns: { purchase_return_lines: "lines" },
  payments: { payment_allocations: "allocations" },
  expenses: {},
  opening_balances: {},
  journal_entries: { journal_entry_lines: "lines" },
  cheque_events: {},
  instalment_plans: { instalment_dues: "dues" },
  cash_counts: {},
  cash_movements: {},
  stock_adjustments: { stock_adjustment_lines: "lines" },
  stock_counts: { stock_count_lines: "lines" },
  transfers: { transfer_lines: "lines" },
  reversals: {},
};

export interface Submission {
  table: string;
  header: Row;
  children: Record<string, Row[]>;
}

const isRow = (value: unknown): value is Row => typeof value === "object" && value !== null && !Array.isArray(value);

export const parseSubmission = (body: unknown): Submission | string => {
  if (!isRow(body)) return "The body must be a JSON object";
  const { table, header, children } = body as Record<string, unknown>;
  if (typeof table !== "string" || !(table in DOCUMENT_CHILDREN)) return `Unknown document table ${String(table)}`;
  if (!isRow(header) || typeof header["id"] !== "string") return "The document header needs an id";
  const allowed = DOCUMENT_CHILDREN[table] ?? {};
  const given = isRow(children) ? (children as Record<string, unknown>) : {};
  const unknown = Object.keys(given).filter((name) => !(name in allowed));
  if (unknown.length) return `${table} cannot have ${unknown.join(", ")}`;
  const lists = Object.fromEntries(Object.keys(allowed).map((name) => [name, Array.isArray(given[name]) ? (given[name] as unknown[]).filter(isRow) : []]));
  return { table, header, children: lists };
};

export const toDocument = (submission: Submission, extras: Record<string, unknown> = {}): PostableDocument => {
  const fields = Object.fromEntries(
    Object.entries(DOCUMENT_CHILDREN[submission.table] ?? {}).map(([childTable, field]) => [field, submission.children[childTable] ?? []]),
  );
  return { table: submission.table, header: submission.header, ...fields, ...extras } as unknown as PostableDocument;
};
