import { formatAmount, type Statement, type StatementEntry, type UnpaidDocument } from "@orderup/domain";
import { drCr, dueWording } from "./balance.ts";
import { formatDate } from "./dates.ts";
import { documentLabel, kindLabel } from "./labels.ts";
import { formatPeriod } from "./period.ts";

export interface StatementShare {
  partyName: string;
  statement: Statement;
  unpaid: readonly UnpaidDocument[];
}

export const movement = (entry: Pick<StatementEntry, "debit" | "credit">): string =>
  entry.debit > 0 ? `Dr ${formatAmount(entry.debit)}` : `Cr ${formatAmount(entry.credit)}`;

export const entryTitle = (entry: Pick<StatementEntry, "voucherKind" | "reference">): string =>
  [kindLabel(entry.voucherKind), entry.reference].filter(Boolean).join(" ");

const entryLine = (entry: StatementEntry): string => `${formatDate(entry.date)}  ${entryTitle(entry)}  ${movement(entry)}  = ${drCr(entry.runningBalance)}`;

export const unpaidTitle = (document: UnpaidDocument): string =>
  [documentLabel(document.targetTable), document.reference, document.reference ? `(${document.number})` : document.number].filter(Boolean).join(" ");

const unpaidLine = (document: UnpaidDocument): string =>
  `${unpaidTitle(document)}  ${formatDate(document.date)}  remaining ${formatAmount(document.remaining)}, due ${formatDate(document.dueOn)}`;

export const statementText = ({ partyName, statement, unpaid }: StatementShare): string =>
  [
    `Statement for ${partyName}`,
    formatPeriod(statement),
    "Amounts in Rs. Dr is due from you, Cr is due to you.",
    "",
    `Opening balance  ${drCr(statement.openingBalance)}`,
    ...statement.entries.map(entryLine),
    `Closing balance  ${drCr(statement.closingBalance)}`,
    dueWording(statement.closingBalance),
    ...(unpaid.length ? ["", "Unpaid bills", ...unpaid.map(unpaidLine)] : []),
  ].join("\n");
