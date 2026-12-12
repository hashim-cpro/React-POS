import { useState } from "react";
import { useSelector } from "react-redux";
import Input from "../../components/Input";
import Page from "../../components/Page";
import SplitView from "../../components/SplitView";
import searchRecords from "../../lib/search";
import { selectProducts } from "../inventory/inventorySlice";
import CurrentCart from "./CurrentCart";
import ReceiptModal from "./ReceiptModal";
import SaleProductCard from "./SaleProductCard";

export default function SalesPage() {
  const products = useSelector(selectProducts);
  const [query, setQuery] = useState("");
  const [receipt, setReceipt] = useState(null);
  const matches = searchRecords(products, query, ["name", "sku"]);

  return (
    <Page>
      <SplitView mainClassName="space-y-4" asideClassName="space-y-4" aside={<CurrentCart onCheckout={setReceipt} />}>
        <Input placeholder="Scan barcode or search product..." value={query} onChange={(event) => setQuery(event.target.value)} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matches.map((product) => (
            <SaleProductCard key={product.id} product={product} />
          ))}
        </div>
      </SplitView>
      {receipt && <ReceiptModal sale={receipt} onClose={() => setReceipt(null)} />}
    </Page>
  );
}
