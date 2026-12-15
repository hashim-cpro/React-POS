import { useLiveQuery } from "@orderup/sync/react";
import { KHATA_TABLES, readPartyKhata } from "./partyKhata";

export default function usePartyKhata(partyId, { from, to }) {
  return useLiveQuery((engine) => readPartyKhata(engine, partyId, from, to), KHATA_TABLES, [partyId, from, to]);
}
