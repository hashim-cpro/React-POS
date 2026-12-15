import { useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import Page from "../../components/Page";
import PageTabs from "../../components/PageTabs";
import { selectProducts, selectStockMoves } from "./inventorySlice";
import ProductsScreen from "./ProductsScreen";
import StockMovesTable from "./StockMovesTable";

export default function InventoryPage() {
  const products = useSelector(selectProducts);
  const moves = useSelector(selectStockMoves);
  const tabs = [
    { to: "/inventory", label: "Products", count: products.length, end: true },
    { to: "/inventory/moves", label: "Stock moves", count: moves.length },
  ];
  return (
    <Page className="gap-3">
      <PageTabs label="Inventory" tabs={tabs} className="-mt-2" />
      <Routes>
        <Route index element={<ProductsScreen />} />
        <Route path="moves" element={<StockMovesTable />} />
        <Route path="*" element={<Navigate to="/inventory" replace />} />
      </Routes>
    </Page>
  );
}
