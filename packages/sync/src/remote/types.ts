import type { Row } from "../manifest/index.ts";

export type PullFilter =
  | { kind: "since"; column: string; value: string }
  | { kind: "isNull"; column: string };

export interface PullRequest {
  table: string;
  cursor: string | null;
  filters: readonly PullFilter[];
  limit: number;
}

export interface PullPage {
  rows: Row[];
  cursor: string | null;
}

export interface ChildrenRequest {
  table: string;
  column: string;
  parentIds: readonly string[];
}

export interface DocumentPost {
  table: string;
  header: Row;
  children: Record<string, Row[]>;
}

export type DocumentResult = { accepted: true } | { accepted: false; problems: string[] };

export interface Remote {
  pull(request: PullRequest): Promise<PullPage>;
  pullChildren(request: ChildrenRequest): Promise<Row[]>;
  upsert(table: string, row: Row): Promise<void>;
  create(table: string, row: Row): Promise<void>;
  postDocument(post: DocumentPost): Promise<DocumentResult>;
  subscribe(tables: readonly string[], onChange: (table: string) => void): () => void;
}
