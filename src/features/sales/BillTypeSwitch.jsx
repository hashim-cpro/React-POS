import { useDispatch, useSelector } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import KeyCombo from "../../components/KeyCombo";
import SegmentedControl from "../../components/SegmentedControl";
import useMediaQuery from "../../hooks/useMediaQuery";
import useShortcut from "../../hooks/useShortcut";
import { billTypeChanged, selectBillType } from "./cartSlice";
import WholesaleLabel from "./WholesaleLabel";

const PHONE = "(max-width: 599px)";

const BILL_TYPES = [
  { value: "retail", label: "Retail" },
  { value: "wholesale", label: <WholesaleLabel />, tone: "wholesale" },
];

export default function BillTypeSwitch() {
  const dispatch = useDispatch();
  const billType = useSelector(selectBillType);
  const phone = useMediaQuery(PHONE);
  useShortcut(shortcuts.toggleWholesale, () => dispatch(billTypeChanged(billType === "retail" ? "wholesale" : "retail")));

  return (
    <div className="flex items-center gap-2">
      <SegmentedControl size={phone ? "sm" : "md"} label="Prices" options={BILL_TYPES} value={billType} onChange={(value) => dispatch(billTypeChanged(value))} />
      <KeyCombo combo={shortcuts.toggleWholesale} className="max-md:hidden" />
    </div>
  );
}
