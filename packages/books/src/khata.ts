import { statement, unpaidDocuments, type PartyLine, type Statement, type UnpaidDocument, type Voucher } from "@orderup/domain";
import type { Engine } from "@orderup/sync";
import { partyAccounts } from "./context.ts";
import { allocationsTo, openDocumentsOf } from "./openTargets.ts";
import { amount, placeholders, text } from "./rows.ts";

export const partyBalances = async (engine: Engine): Promise<Map<string, number>> => {
  const accounts = await partyAccounts(engine);
  if (!accounts.length) return new Map();
  const rows = await engine.query(
    `SELECT partyId, SUM(debit) - SUM(credit) AS balance FROM voucher_lines WHERE partyId IS NOT NULL AND accountId IN (${placeholders(accounts)}) GROUP BY partyId`,
    accounts,
  );
  return new Map(rows.map((row) => [text(row.partyId), amount(row.balance)]));
};

export const partyStatement = async (engine: Engine, partyId: string, from: string, to: string): Promise<Statement> => {
  const accounts = await partyAccounts(engine);
  const lines = (await engine.rows("voucher_lines", { where: { partyId } })) as unknown as PartyLine[];
  const voucherIds = [...new Set(lines.map((line) => line.voucherId))];
  const vouchers = voucherIds.length
    ? ((await engine.query(`SELECT id, sourceTable, sourceId, kind FROM vouchers WHERE id IN (${placeholders(voucherIds)})`, voucherIds)) as unknown as Voucher[])
    : [];
  return statement(lines, partyId, accounts, from, to, vouchers);
};

export const unpaidDocumentsOf = async (engine: Engine, partyId: string, asOf: string): Promise<UnpaidDocument[]> => {
  const [documents, party] = await Promise.all([openDocumentsOf(engine, partyId), engine.get("parties", partyId)]);
  const allocations = await allocationsTo(engine, documents.map((document) => document.targetId));
  const termsDays = typeof party?.termsDays === "number" ? party.termsDays : 0;
  return unpaidDocuments(documents, allocations, asOf, { [partyId]: termsDays });
};
