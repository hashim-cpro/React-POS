import { useEffect, useState } from "react";
import { watchPartyKhata } from "../../../engine";

export default function usePartyKhata(partyId, { from, to }) {
  const key = `${partyId}|${from}|${to}`;
  const [loaded, setLoaded] = useState({ key: null, khata: null });
  useEffect(() => watchPartyKhata(partyId, { from, to }, (khata) => setLoaded({ key, khata })), [partyId, from, to, key]);
  return loaded.key === key ? loaded.khata : null;
}
