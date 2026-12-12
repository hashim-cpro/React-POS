import { useDispatch, useSelector } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import KeyCombo from "../../components/KeyCombo";
import SegmentedControl from "../../components/SegmentedControl";
import useShortcut from "../../hooks/useShortcut";
import cx from "../../lib/cx";
import { billTypeChanged, selectBillType } from "./cartSlice";

const BILL_TYPES = [
  { value: "retail", label: "Retail" },
  { value: "wholesale", label: "Wholesale", tone: "wholesale" },
];

export default function BillTypeSwitch({ withShortcut = false, className }) {
  const dispatch = useDispatch();
  const billType = useSelector(selectBillType);
  const toggle = () => dispatch(billTypeChanged(billType === "retail" ? "wholesale" : "retail"));
  useShortcut(shortcuts.toggleWholesale, toggle, { enabled: withShortcut });

  return (
    <div className={cx("items-center gap-2", className)}>
      <SegmentedControl label="Prices" options={BILL_TYPES} value={billType} onChange={(value) => dispatch(billTypeChanged(value))} />
      {withShortcut && <KeyCombo combo={shortcuts.toggleWholesale} />}
    </div>
  );
}
