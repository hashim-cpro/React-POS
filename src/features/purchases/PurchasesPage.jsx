import Page from "../../components/Page";
import PurchaseBill from "./PurchaseBill";
import RecentPurchases from "./RecentPurchases";

export default function PurchasesPage() {
  return (
    <Page>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_var(--size-cart)]">
        <PurchaseBill />
        <RecentPurchases />
      </div>
    </Page>
  );
}
