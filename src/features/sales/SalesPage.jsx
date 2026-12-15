import { useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import { shortcuts } from "../../app/shortcuts";
import Page from "../../components/Page";
import PageTabs from "../../components/PageTabs";
import HeldTab from "./HeldTab";
import HistoryTab from "./HistoryTab";
import NewSaleTab from "./NewSaleTab";
import ReturnsTab from "./ReturnsTab";
import { selectHeld } from "./salesSlice";

export default function SalesPage() {
  const held = useSelector(selectHeld);
  const tabs = [
    { to: "/sales", label: "New sale", end: true, shortcut: shortcuts.newSale },
    { to: "/sales/history", label: "History" },
    { to: "/sales/held", label: "Held", count: held.length },
    { to: "/sales/returns", label: "Returns" },
  ];

  return (
    <Page className="@lg:min-h-0">
      <PageTabs label="Sales" tabs={tabs} className="-mt-2 focused:hidden" />
      <Routes>
        <Route index element={<NewSaleTab />} />
        <Route path="history" element={<HistoryTab />} />
        <Route path="held" element={<HeldTab />} />
        <Route path="returns" element={<ReturnsTab />} />
        <Route path="*" element={<Navigate to="/sales" replace />} />
      </Routes>
    </Page>
  );
}
