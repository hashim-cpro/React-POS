import { PHONE_SLOT_COUNT } from "../../app/navigation";
import { navigationLoaded } from "../settings/navigationSlice";
import { staffIdFor, defineReadModel } from "../../../engine";
import { NAVIGATION_TABLE, navigationRowKey } from "./navigationRows";

const toItem = ({ kind, targetId, hidden }) => ({ kind, id: targetId, ...(hidden && { hidden: true }) });

const toPhoneSlots = (rows) =>
  Array.from({ length: PHONE_SLOT_COUNT }, (_, slot) => {
    const row = rows.find((candidate) => candidate.phoneSlot === slot);
    return row ? navigationRowKey(row) : null;
  });

export const navigationReadModel = defineReadModel({
  name: "navigation",
  tables: [NAVIGATION_TABLE],
  load: async (engine, state) => {
    const rows = await engine.rows(NAVIGATION_TABLE, { where: { staffId: staffIdFor(state.auth.user) }, orderBy: [["position", "asc"]] });
    return rows.length ? { items: rows.map(toItem), phoneSlots: toPhoneSlots(rows) } : { items: null, phoneSlots: null };
  },
  loaded: navigationLoaded,
});
