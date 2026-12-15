import { optional } from "../optional.ts";
import type { Voucher, VoucherKind } from "../types/ledger.ts";
import { linesOfParty, owedToUsBy, type OwedToUs, type PartyLine } from "./sign.ts";

export interface StatementEntry {
  lineId: string;
  voucherId: string;
  date: string;
  reference?: string;
  dueDate?: string;
  debit: number;
  credit: number;
  runningBalance: OwedToUs;
  sourceTable?: string;
  sourceId?: string;
  voucherKind?: VoucherKind;
}

export interface Statement {
  partyId: string;
  from: string;
  to: string;
  openingBalance: OwedToUs;
  entries: StatementEntry[];
  totalDebit: number;
  totalCredit: number;
  closingBalance: OwedToUs;
}

const inLedgerOrder = (first: PartyLine, second: PartyLine): number =>
  first.date.localeCompare(second.date) || first.voucherId.localeCompare(second.voucherId) || first.position - second.position;

export const statement = (
  lines: readonly PartyLine[],
  partyId: string,
  accounts: readonly string[],
  from: string,
  to: string,
  vouchers: readonly Pick<Voucher, "id" | "sourceTable" | "sourceId" | "kind">[] = [],
): Statement => {
  const own = linesOfParty(lines, partyId, accounts).sort(inLedgerOrder);
  const openingBalance = own.filter((line) => line.date < from).reduce((total, line) => total + owedToUsBy(line), 0);
  const voucherById = new Map(vouchers.map((voucher) => [voucher.id, voucher]));
  let runningBalance = openingBalance;
  const entries = own
    .filter((line) => line.date >= from && line.date <= to)
    .map((line): StatementEntry => {
      runningBalance += owedToUsBy(line);
      const voucher = voucherById.get(line.voucherId);
      return {
        lineId: line.id,
        voucherId: line.voucherId,
        date: line.date,
        debit: line.debit,
        credit: line.credit,
        runningBalance,
        ...optional("reference", line.reference),
        ...optional("dueDate", line.dueDate),
        ...optional("sourceTable", voucher?.sourceTable),
        ...optional("sourceId", voucher?.sourceId),
        ...optional("voucherKind", voucher?.kind),
      };
    });
  return {
    partyId,
    from,
    to,
    openingBalance,
    entries,
    totalDebit: entries.reduce((total, entry) => total + entry.debit, 0),
    totalCredit: entries.reduce((total, entry) => total + entry.credit, 0),
    closingBalance: runningBalance,
  };
};
