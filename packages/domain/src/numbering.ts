import type { DocumentType } from "./types/documents.ts";

export const DOCUMENT_NUMBER_DIGITS = 5;

const SEGMENT = /^[A-Za-z0-9]+$/;
const DOCUMENT_NUMBER = /^([A-Za-z0-9]+)-([A-Za-z0-9]+)-(\d+)$/;

export const DOCUMENT_PREFIXES: Readonly<Record<DocumentType, string>> = {
  sales: "S",
  sale_returns: "SR",
  purchases: "P",
  purchase_returns: "PR",
  payments: "PAY",
  expenses: "E",
  journal_entries: "J",
  opening_balances: "OB",
  stock_adjustments: "ADJ",
  stock_counts: "SC",
  transfers: "TR",
  cheque_events: "CHQ",
  instalment_plans: "IP",
  cash_counts: "CC",
  cash_movements: "CM",
  reversals: "REV",
};

export interface DocumentNumber {
  prefix: string;
  devicePrefix: string;
  sequence: number;
}

export const formatDocumentNumber = (prefix: string, devicePrefix: string, next: number): string => {
  if (!SEGMENT.test(prefix) || !SEGMENT.test(devicePrefix)) throw new RangeError("Prefixes may only contain letters and digits");
  if (!Number.isSafeInteger(next) || next < 1) throw new RangeError("The sequence must be a positive whole number");
  return `${prefix}-${devicePrefix}-${String(next).padStart(DOCUMENT_NUMBER_DIGITS, "0")}`;
};

export const parseDocumentNumber = (number: string): DocumentNumber | null => {
  const match = DOCUMENT_NUMBER.exec(number);
  if (!match?.[1] || !match[2] || !match[3]) return null;
  const sequence = Number(match[3]);
  return Number.isSafeInteger(sequence) && sequence > 0 ? { prefix: match[1], devicePrefix: match[2], sequence } : null;
};
