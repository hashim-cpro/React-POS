import { PlusIcon } from "@heroicons/react/24/outline";
import Button from "../../components/Button";
import Card from "../../components/Card";
import SplitView from "../../components/SplitView";
import Text from "../../components/Text";
import useModal from "../../hooks/useModal";
import ProductCard from "../inventory/ProductCard";
import ProductCatalog from "../inventory/ProductCatalog";
import PurchaseFormModal from "./PurchaseFormModal";
import PurchaseHistoryCard from "./PurchaseHistoryCard";
import RecentPurchasesCard from "./RecentPurchasesCard";

export default function PurchasesPage() {
  const purchase = useModal();

  return (
    <SplitView
      aside={
        <>
          <RecentPurchasesCard />
          <PurchaseHistoryCard />
        </>
      }
    >
      <Card>
        <ProductCatalog
          renderProduct={(product) => (
            <ProductCard
              key={product.id}
              product={product}
              subtitle={`SKU: ${product.sku}`}
              compact
              action={
                <Button size="sm" icon={PlusIcon} onClick={() => purchase.open(product)}>
                  Purchase Stock
                </Button>
              }
            >
              <Text variant="muted">Current Stock: {product.quantity}</Text>
            </ProductCard>
          )}
        />
      </Card>
      {purchase.isOpen && <PurchaseFormModal product={purchase.record} onClose={purchase.close} />}
    </SplitView>
  );
}
