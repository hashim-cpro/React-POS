import { partyStatement, unpaidDocumentsOf } from "@orderup/books";
import type { Statement, UnpaidDocument } from "@orderup/domain";
import type { Engine } from "@orderup/sync";
import { todayIso } from "../lib/dates.ts";
import { partyFromRow, type PartySummary } from "../lib/party.ts";
import { EARLIEST_DATE, periodFor, type PeriodPreset } from "../lib/period.ts";

export interface PartyLedger {
  party: PartySummary;
  balance: number;
  statement: Statement;
  unpaid: UnpaidDocument[];
}

export const loadPartyLedger = async (engine: Engine, partyId: string, preset: PeriodPreset): Promise<PartyLedger | null> => {
  const row = await engine.get("parties", partyId);
  if (!row) return null;
  const today = todayIso();
  const history = await partyStatement(engine, partyId, EARLIEST_DATE, today);
  const period = periodFor(preset, history.entries, today);
  const [statement, unpaid] = await Promise.all([
    period.from === EARLIEST_DATE ? history : partyStatement(engine, partyId, period.from, period.to),
    unpaidDocumentsOf(engine, partyId, today),
  ]);
  return { party: partyFromRow(row), balance: history.closingBalance, statement, unpaid };
};
