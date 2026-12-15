import { STORE_DEFAULT_NAVIGATION, STORE_DEFAULT_PHONE_SLOTS } from "../../app/navigation";
import { navigationKey, selectNavigationState } from "../../features/settings/navigationSlice";
import { staffIdFor } from "../device";
import { engineCommand } from "./engineCommand";
import { NAVIGATION_TABLE, navigationRowKey } from "./navigationRows";
import { reconcileRows } from "../records";

const desiredRows = ({ items, phoneSlots }, staffId) => {
  if (!items && !phoneSlots) return [];
  const slots = phoneSlots ?? STORE_DEFAULT_PHONE_SLOTS;
  return (items ?? STORE_DEFAULT_NAVIGATION).map((item, position) => {
    const slot = slots.indexOf(navigationKey(item));
    return { staffId, kind: item.kind, targetId: item.id, position, hidden: Boolean(item.hidden), phoneSlot: slot === -1 ? null : slot };
  });
};

const saveNavigation = async (engine, _, state) => {
  const staffId = staffIdFor(state.auth.user);
  const existing = await engine.rows(NAVIGATION_TABLE, { where: { staffId } });
  await reconcileRows(engine, NAVIGATION_TABLE, existing, desiredRows(selectNavigationState(state), staffId), navigationRowKey);
};

export const changeNavigation = engineCommand(saveNavigation);
