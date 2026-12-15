import { useLiveQuery } from "@orderup/sync/react";
import { LEDGER_TABLES } from "../engine/ledgerTables.ts";
import { loadKhata } from "./loadKhata.ts";

export const useKhata = () => useLiveQuery(loadKhata, LEDGER_TABLES, []);
