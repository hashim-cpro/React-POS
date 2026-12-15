import { useLiveQuery } from "@orderup/sync/react";
import { LEDGER_TABLES } from "../engine/ledgerTables.ts";
import type { PeriodPreset } from "../lib/period.ts";
import { loadPartyLedger } from "./loadPartyLedger.ts";

export const usePartyLedger = (partyId: string, preset: PeriodPreset) =>
  useLiveQuery((engine) => loadPartyLedger(engine, partyId, preset), LEDGER_TABLES, [partyId, preset]);
