import { useDispatch, useStore } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import { changeNavigation } from "../../data/workspace/navigationCommands";
import useToast from "../../hooks/useToast";
import {
  navigationItemMoved,
  navigationItemStepped,
  navigationItemToggled,
  navigationPinAdded,
  navigationReset,
  navigationRestored,
  phoneSlotChanged,
  selectNavigationState,
} from "./navigationSlice";

export default function useNavigationChanges() {
  const dispatch = useDispatch();
  const store = useStore();
  const showToast = useToast();

  const change = (action, message) => {
    const previous = selectNavigationState(store.getState());
    dispatch(changeNavigation(action));
    showToast({ message, actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => dispatch(changeNavigation(navigationRestored(previous))) }] });
  };

  return {
    move: (entry, beforeKey) => change(navigationItemMoved({ key: entry.key, beforeKey }), `Moved ${entry.label}`),
    step: (entry, step) => change(navigationItemStepped({ key: entry.key, step }), `Moved ${entry.label}`),
    toggle: (entry) => change(navigationItemToggled(entry.key), `${entry.hidden ? "Showed" : "Hid"} ${entry.label}`),
    pin: (entry) => change(navigationPinAdded({ kind: entry.kind, id: entry.id }), `Pinned ${entry.label}`),
    setPhoneSlot: (slot, entry) =>
      change(phoneSlotChanged({ slot, key: entry?.key }), entry ? `${entry.label} is on the phone bar` : "Emptied a phone bar slot"),
    reset: () => change(navigationReset(), "Navigation is back to the store default"),
  };
}
