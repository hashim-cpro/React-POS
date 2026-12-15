import { DOCUMENT_CHILD_TABLES, isDocumentType, type StoredDocument } from "@orderup/domain";
import type { Row } from "../shared/store.ts";

export type Submission = StoredDocument;

const isRow = (value: unknown): value is Row => typeof value === "object" && value !== null && !Array.isArray(value);

export const parseSubmission = (body: unknown): Submission | string => {
  if (!isRow(body)) return "The body must be a JSON object";
  const { table, header, children } = body as Record<string, unknown>;
  if (typeof table !== "string" || !isDocumentType(table)) return `Unknown document table ${String(table)}`;
  if (!isRow(header) || typeof header["id"] !== "string") return "The document header needs an id";
  const allowed = DOCUMENT_CHILD_TABLES[table];
  const given = isRow(children) ? (children as Record<string, unknown>) : {};
  const unknown = Object.keys(given).filter((name) => !(name in allowed));
  if (unknown.length) return `${table} cannot have ${unknown.join(", ")}`;
  const lists = Object.fromEntries(Object.keys(allowed).map((name) => [name, Array.isArray(given[name]) ? (given[name] as unknown[]).filter(isRow) : []]));
  return { table, header, children: lists };
};
