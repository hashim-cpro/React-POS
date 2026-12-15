import { useSelector } from "react-redux";
import ListView from "../views/ListView";
import useListView from "../views/useListView";
import { purchasesList } from "./purchasesList";
import { selectBills } from "./purchasesSlice";

const NO_CONTEXT = {};

export default function PurchaseBills() {
  const bills = useSelector(selectBills);
  const listView = useListView(purchasesList, bills, NO_CONTEXT);
  return <ListView listView={listView} />;
}
