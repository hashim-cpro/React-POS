import { useState } from "react";
import SplitView from "../../components/SplitView";
import ProductCatalog from "../inventory/ProductCatalog";
import CartPanel from "./CartPanel";
import ReceiptModal from "./ReceiptModal";
import SaleProductCard from "./SaleProductCard";

export default function SalesPage() {
  const [receipt, setReceipt] = useState(null);

  return (
    <>
      <SplitView aside={<CartPanel onCheckout={setReceipt} />}>
        <ProductCatalog
          placeholder="Scan barcode or search product..."
          renderProduct={(product) => <SaleProductCard key={product.id} product={product} />}
        />
      </SplitView>
      {receipt && <ReceiptModal sale={receipt} onClose={() => setReceipt(null)} />}
    </>
  );
}
