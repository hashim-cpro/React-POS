import type { DocumentHeader, Optional } from "../types/rows.ts";
import type { VoucherKind } from "../types/ledger.ts";
import type { Tender } from "../types/rows.ts";
import { methodAccount, systemAccount, type PostingContext } from "./context.ts";
import type { MovementSource } from "./movements.ts";
import { documentReference } from "./terms.ts";
import type { AccountRef, VoucherSpec } from "./voucher.ts";
import type { SystemAccountKey } from "../accounts/systemAccounts.ts";

export const voucherSpec = (table: string, header: DocumentHeader, kind: VoucherKind, context: PostingContext, detail?: Optional<string>): VoucherSpec => ({
  documentId: header.id,
  sourceTable: table,
  kind,
  number: header.number,
  date: header.date,
  reference: documentReference(header.number, detail),
  narration: header.note ?? null,
  branchId: header.branchId ?? context.branchId ?? null,
  postedBy: context.postedBy ?? null,
});

export const movementSource = (table: string, header: DocumentHeader): MovementSource => ({ table, id: header.id, date: header.date });

export const accountOf =
  (context: PostingContext) =>
  (key: SystemAccountKey): AccountRef =>
  () =>
    systemAccount(context, key);

export const methodOf =
  (context: PostingContext) =>
  (methodId: Optional<string> | undefined): AccountRef =>
  () =>
    methodAccount(context, methodId ?? "");

export type MoneyFlow = "in" | "out";

export const tenderAccount = (context: PostingContext, tender: Pick<Tender, "methodId" | "chequeId">, flow: MoneyFlow): AccountRef => {
  if (tender.chequeId) return accountOf(context)(flow === "in" ? "cheques_in_hand" : "cheques_issued");
  return methodOf(context)(tender.methodId);
};

export const totalOf = (rows: readonly { amount: number }[]): number => rows.reduce((total, row) => total + row.amount, 0);
