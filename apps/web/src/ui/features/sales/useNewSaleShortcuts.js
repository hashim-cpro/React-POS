import { useDispatch, useStore } from "react-redux";
import { useNavigate } from "react-router-dom";
import { shortcuts } from "../../app/shortcuts";
import useShortcut from "../../hooks/useShortcut";
import { appearanceChanged } from "../settings/appearanceSlice";
import { moveSelection } from "./cartSlice";
import { selectSales } from "./salesSlice";

export default function useNewSaleShortcuts({ enabled, focusMode, selectedId, charge, holdSale, pickCustomer, removeLine, print }) {
  const dispatch = useDispatch();
  const store = useStore();
  const navigate = useNavigate();
  const options = { enabled };

  useShortcut([shortcuts.primaryAction, shortcuts.charge], charge, options);
  useShortcut([shortcuts.previousLine, shortcuts.nextLine], (_, combo) => dispatch(moveSelection(combo === shortcuts.nextLine ? 1 : -1)), options);
  useShortcut(shortcuts.removeLine, () => selectedId && removeLine(selectedId), options);
  useShortcut(shortcuts.customer, () => pickCustomer(), options);
  useShortcut([shortcuts.recallHeld, shortcuts.holdSale], (_, combo) => (combo === shortcuts.recallHeld ? navigate("/sales/held") : holdSale()), options);
  useShortcut(shortcuts.printReceipt, () => {
    const [last] = selectSales(store.getState());
    if (last) print(last);
  }, options);
  useShortcut(shortcuts.focusMode, () => dispatch(appearanceChanged({ focusMode: !focusMode })), options);
}
