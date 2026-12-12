import { useDispatch, useSelector } from "react-redux";
import FormField from "../../components/FormField";
import Select from "../../components/Select";
import { billTypeChanged, selectBillType } from "./cartSlice";

const BILL_TYPES = [
  { value: "retail", label: "Retail" },
  { value: "wholesale", label: "Wholesale" },
];

export default function BillTypeSelector() {
  const dispatch = useDispatch();
  const billType = useSelector(selectBillType);

  return (
    <FormField
      label="Bill Type"
      layout="filter"
      as={Select}
      options={BILL_TYPES}
      className="mb-4"
      value={billType}
      onChange={(event) => dispatch(billTypeChanged(event.target.value))}
    />
  );
}
