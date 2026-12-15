import { watchQuery } from "../watchQuery";
import { KHATA_TABLES, readPartyKhata } from "./partyKhata";

export const watchPartyKhata = (partyId, { from, to }, onResult) => watchQuery((engine) => readPartyKhata(engine, partyId, from, to), KHATA_TABLES, onResult);
