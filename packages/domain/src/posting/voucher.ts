import { voucherIdFor, voucherLineIdFor } from "../ids.ts";
import { assertPaisa } from "../money/paisa.ts";
import { optional } from "../optional.ts";
import type { Optional } from "../types/rows.ts";
import type { Voucher, VoucherKind, VoucherLine } from "../types/ledger.ts";
import { assertBalanced } from "../validation/invariants.ts";

export type AccountRef = string | (() => string);

export interface LineDraft {
  account: AccountRef;
  signedAmount: number;
  partyId?: Optional<string>;
  dueDate?: Optional<string>;
}

interface LineExtras {
  partyId?: Optional<string>;
  dueDate?: Optional<string>;
}

export const debit = (account: AccountRef, amount: number, extras: LineExtras = {}): LineDraft => ({ account, signedAmount: assertPaisa(amount), ...extras });

export const credit = (account: AccountRef, amount: number, extras: LineExtras = {}): LineDraft => ({ account, signedAmount: -assertPaisa(amount), ...extras });

const resolve = (account: AccountRef): string => (typeof account === "string" ? account : account());

export interface VoucherSpec {
  documentId: string;
  sourceTable: string;
  kind: VoucherKind;
  number: string;
  date: string;
  reference: string;
  narration?: Optional<string>;
  reversesVoucherId?: Optional<string>;
  branchId?: Optional<string>;
  postedBy?: Optional<string>;
}

export interface BuiltVoucher {
  voucher: Voucher | null;
  voucherLines: VoucherLine[];
}

export const buildVoucher = (spec: VoucherSpec, drafts: readonly LineDraft[]): BuiltVoucher => {
  const voucherId = voucherIdFor(spec.documentId);
  const voucherLines = drafts
    .filter((draft) => draft.signedAmount !== 0)
    .map(
      (draft, index): VoucherLine => ({
        id: voucherLineIdFor(voucherId, index + 1),
        voucherId,
        accountId: resolve(draft.account),
        debit: Math.max(draft.signedAmount, 0),
        credit: Math.max(-draft.signedAmount, 0),
        date: spec.date,
        reference: spec.reference,
        position: index + 1,
        ...optional("partyId", draft.partyId),
        ...optional("dueDate", draft.dueDate),
      }),
    );
  if (voucherLines.length === 0) return { voucher: null, voucherLines: [] };
  assertBalanced(voucherLines);
  const voucher: Voucher = {
    id: voucherId,
    number: spec.number,
    date: spec.date,
    kind: spec.kind,
    sourceTable: spec.sourceTable,
    sourceId: spec.documentId,
    ...optional("branchId", spec.branchId),
    ...optional("narration", spec.narration),
    ...optional("reversesVoucherId", spec.reversesVoucherId),
    ...optional("postedBy", spec.postedBy),
  };
  return { voucher, voucherLines };
};
