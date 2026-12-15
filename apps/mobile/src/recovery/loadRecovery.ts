import { unpaidDocumentsOf } from "@orderup/books";
import type { Engine } from "@orderup/sync";
import { loadKhata } from "../khata/loadKhata.ts";
import { todayIso } from "../lib/dates.ts";
import { recoveryList, type RecoveryEntry } from "../lib/recovery.ts";

export const loadRecovery = async (engine: Engine): Promise<RecoveryEntry[]> => {
  const today = todayIso();
  const owing = (await loadKhata(engine)).filter((entry) => entry.balance > 0);
  const inputs = await Promise.all(owing.map(async (entry) => ({ ...entry, documents: await unpaidDocumentsOf(engine, entry.party.id, today) })));
  return recoveryList(inputs, today);
};
