import type { DocumentType, PostableDocument } from "./types/documents.ts";

export const DOCUMENT_CHILD_TABLES: Readonly<Record<DocumentType, Readonly<Record<string, string>>>> = {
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

export const isDocumentType = (table: string): table is DocumentType => Object.hasOwn(DOCUMENT_CHILD_TABLES, table);

export type StoredRow = Record<string, string | number | boolean | null>;

export interface StoredDocument {
  table: DocumentType;
  header: StoredRow;
  children: Record<string, StoredRow[]>;
}

export const toPostableDocument = (stored: StoredDocument, extras: Record<string, unknown> = {}): PostableDocument => {
  const fields = Object.fromEntries(Object.entries(DOCUMENT_CHILD_TABLES[stored.table]).map(([table, field]) => [field, stored.children[table] ?? []]));
  return { table: stored.table, header: stored.header, ...fields, ...extras } as unknown as PostableDocument;
};

export const toStoredDocument = (document: PostableDocument): StoredDocument => {
  const source = document as unknown as Record<string, unknown>;
  const children = Object.fromEntries(
    Object.entries(DOCUMENT_CHILD_TABLES[document.table]).map(([table, field]) => [table, (source[field] ?? []) as StoredRow[]]),
  );
  return { table: document.table, header: document.header as unknown as StoredRow, children };
};
