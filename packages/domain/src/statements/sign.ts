export type OwedToUs = number;

export interface PartyLine {
  id: string;
  voucherId: string;
  accountId: string;
  partyId?: string | null;
  debit: number;
  credit: number;
  date: string;
  reference?: string | null;
  dueDate?: string | null;
  position: number;
}

export const owedToUsBy = (line: Pick<PartyLine, "debit" | "credit">): OwedToUs => line.debit - line.credit;

export const linesOfParty = <T extends PartyLine>(lines: readonly T[], partyId: string, accounts: readonly string[]): T[] =>
  lines.filter((line) => line.partyId === partyId && accounts.includes(line.accountId));

export const partyBalance = (lines: readonly PartyLine[], partyId: string, accounts: readonly string[]): OwedToUs =>
  linesOfParty(lines, partyId, accounts).reduce((total, line) => total + owedToUsBy(line), 0);
