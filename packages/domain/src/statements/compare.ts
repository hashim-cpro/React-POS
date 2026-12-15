import { optional } from "../optional.ts";
import type { StatementMark } from "../types/money.ts";
import type { Optional } from "../types/rows.ts";
import type { OwedToUs } from "./sign.ts";
import type { Statement, StatementEntry } from "./statement.ts";

export interface OurDocument {
  sourceTable?: string;
  sourceId: string;
  reference?: string;
  ourAmount: OwedToUs;
}

export interface TheirLine {
  sourceId?: Optional<string>;
  reference?: Optional<string>;
  theirAmount: OwedToUs | null;
  note?: Optional<string>;
}

export interface CheckLine {
  sourceTable?: string;
  sourceId?: string;
  reference?: string;
  ourAmount?: OwedToUs;
  theirAmount?: OwedToUs;
  mark: StatementMark;
  note?: string;
}

export interface StatementComparison {
  ourBalance: OwedToUs;
  claimedBalance: OwedToUs;
  difference: number;
  explained: number;
  unexplained: number;
  lines: CheckLine[];
  unchecked: OurDocument[];
}

export const documentsOf = (entries: readonly StatementEntry[]): OurDocument[] => {
  const documents = new Map<string, OurDocument>();
  entries.forEach((entry) => {
    const sourceId = entry.sourceId ?? entry.voucherId;
    const existing = documents.get(sourceId);
    const amount = entry.debit - entry.credit;
    if (existing) existing.ourAmount += amount;
    else documents.set(sourceId, { sourceId, ourAmount: amount, ...optional("sourceTable", entry.sourceTable), ...optional("reference", entry.reference) });
  });
  return [...documents.values()];
};

const markFor = (ourAmount: OwedToUs, theirAmount: OwedToUs | null): StatementMark => {
  if (theirAmount === null) return "missing_theirs";
  return theirAmount === ourAmount ? "matched" : "amount_differs";
};

const gapOf = (line: CheckLine): number => (line.theirAmount ?? 0) - (line.ourAmount ?? 0);

export const compareStatement = (ours: Pick<Statement, "closingBalance" | "entries">, theirClaimedBalance: OwedToUs, theirLines: readonly TheirLine[]): StatementComparison => {
  const documents = documentsOf(ours.entries);
  const byId = new Map(documents.map((document) => [document.sourceId, document]));
  const lines = theirLines.map((their): CheckLine => {
    const ourDocument = their.sourceId ? byId.get(their.sourceId) : undefined;
    const shared = { ...optional("note", their.note), ...optional("theirAmount", their.theirAmount) };
    if (!ourDocument) return { mark: "missing_ours", ...optional("reference", their.reference), ...shared };
    return {
      mark: markFor(ourDocument.ourAmount, their.theirAmount ?? null),
      sourceId: ourDocument.sourceId,
      ourAmount: ourDocument.ourAmount,
      ...optional("sourceTable", ourDocument.sourceTable),
      ...optional("reference", ourDocument.reference ?? their.reference),
      ...shared,
    };
  });
  const checked = new Set(lines.flatMap((line) => (line.sourceId ? [line.sourceId] : [])));
  const difference = theirClaimedBalance - ours.closingBalance;
  const explained = lines.reduce((total, line) => total + gapOf(line), 0);
  return {
    ourBalance: ours.closingBalance,
    claimedBalance: theirClaimedBalance,
    difference,
    explained,
    unexplained: difference - explained,
    lines,
    unchecked: documents.filter((document) => !checked.has(document.sourceId)),
  };
};
