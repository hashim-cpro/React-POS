import { partyBalances } from "@orderup/books";
import type { Engine } from "@orderup/sync";
import { khataEntries, type KhataEntry } from "../lib/khata.ts";
import { partyFromRow } from "../lib/party.ts";

export const loadKhata = async (engine: Engine): Promise<KhataEntry[]> => {
  const [rows, balances] = await Promise.all([engine.rows("parties", { orderBy: [["name", "asc"]] }), partyBalances(engine)]);
  return khataEntries(rows.map(partyFromRow), balances);
};
