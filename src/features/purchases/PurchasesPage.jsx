import { useState } from "react";
import { useSelector } from "react-redux";
import Card from "../../components/Card";
import CardBody from "../../components/CardBody";
import CardHeader from "../../components/CardHeader";
import EmptyState from "../../components/EmptyState";
import Input from "../../components/Input";
import Page from "../../components/Page";
import SplitView from "../../components/SplitView";
import useModal from "../../hooks/useModal";
import searchRecords from "../../lib/search";
import { selectProducts } from "../inventory/inventorySlice";
import { PRODUCT_SEARCH_FIELDS } from "../inventory/productFilters";
import PurchaseFormModal from "./PurchaseFormModal";
import PurchaseHistoryCard from "./PurchaseHistoryCard";
import PurchaseTile from "./PurchaseTile";
import RecentPurchasesCard from "./RecentPurchasesCard";

export default function PurchasesPage() {
  const products = useSelector(selectProducts);
  const [query, setQuery] = useState("");
  const purchase = useModal();
  const matches = searchRecords(products, query, PRODUCT_SEARCH_FIELDS);

  return (
    <Page>
      <SplitView
        aside={
          <>
            <RecentPurchasesCard />
            <PurchaseHistoryCard />
          </>
        }
      >
        <Card>
          <CardHeader>
            <Input placeholder="Search products..." value={query} onChange={(event) => setQuery(event.target.value)} />
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {matches.map((product) => (
                <PurchaseTile key={product.id} product={product} onPurchase={purchase.open} />
              ))}
              {matches.length === 0 && (
                <EmptyState as="div" className="col-span-full py-4">
                  No products found
                </EmptyState>
              )}
            </div>
          </CardBody>
        </Card>
      </SplitView>
      {purchase.isOpen && <PurchaseFormModal product={purchase.record} onClose={purchase.close} />}
    </Page>
  );
}
