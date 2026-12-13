import { useSelector } from "react-redux";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { shortcuts } from "../../app/shortcuts";
import Page from "../../components/Page";
import PageTabs from "../../components/PageTabs";
import useShortcut from "../../hooks/useShortcut";
import PurchaseBills from "./PurchaseBills";
import PurchaseBillScreen from "./PurchaseBillScreen";
import { selectUnpaidBills } from "./purchasesSlice";

export default function PurchasesPage() {
  const navigate = useNavigate();
  const unpaid = useSelector(selectUnpaidBills);
  useShortcut(shortcuts.newItem, () => navigate("/purchases"));
  const tabs = [
    { to: "/purchases", label: "New purchase", end: true, shortcut: shortcuts.newItem },
    { to: "/purchases/bills", label: "Bills", count: unpaid.length },
  ];

  return (
    <Page className="@lg:min-h-0">
      <PageTabs label="Purchases" tabs={tabs} className="-mt-2 focused:mt-0" />
      <Routes>
        <Route index element={<PurchaseBillScreen />} />
        <Route path="bills" element={<PurchaseBills />} />
        <Route path="*" element={<Navigate to="/purchases" replace />} />
      </Routes>
    </Page>
  );
}
