import { useSelector } from "react-redux";
import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import { selectUser } from "../auth/authSlice";
import CreateStoreForm from "./CreateStoreForm";
import { selectStores, selectStoresStatus } from "./storesSlice";

export default function StoreGate({ children }) {
  const user = useSelector(selectUser);
  const stores = useSelector(selectStores);
  const status = useSelector(selectStoresStatus);

  if (!user || stores.length || status !== "ready") return children;

  if (user.staff) return <EmptyState title="No store yet">Ask your manager to add you to their store.</EmptyState>;

  return (
    <Card className="mx-auto mt-6 flex w-full max-w-[440px] flex-col gap-4">
      <div>
        <h2 className="font-sans text-title-2 text-text">Create your store</h2>
        <p className="font-sans text-body-sm text-text-muted">Your products, sales and team live in a store. You can add more stores later.</p>
      </div>
      <CreateStoreForm />
    </Card>
  );
}
