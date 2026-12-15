import { useLiveQuery } from "@orderup/sync/react";
import { LEDGER_TABLES } from "../engine/ledgerTables.ts";
import { loadRecovery } from "./loadRecovery.ts";

export const useRecovery = () => useLiveQuery(loadRecovery, LEDGER_TABLES, []);
