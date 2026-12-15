import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CheckIcon, PlusIcon } from "@heroicons/react/24/outline";
import Button from "../../components/Button";
import cx from "../../lib/cx";
import CreateStoreDialog from "./CreateStoreDialog";
import { openStore } from "./storeSession";
import { selectCurrentStoreId, selectStores } from "./storesSlice";

export default function StoreSwitcher({ canCreate, onSwitched }) {
  const dispatch = useDispatch();
  const stores = useSelector(selectStores);
  const currentId = useSelector(selectCurrentStoreId);
  const [creating, setCreating] = useState(false);

  const choose = (store) => {
    if (store.id !== currentId) dispatch(openStore(store.id));
    onSwitched();
  };

  return (
    <div className="mt-3 flex flex-col gap-1 border-t pt-3">
      <p className="px-2 font-sans text-caption text-text-muted">Store</p>
      {stores.map((store) => (
        <button
          key={store.id}
          type="button"
          onClick={() => choose(store)}
          aria-current={store.id === currentId ? "true" : undefined}
          className={cx(
            "flex min-h-10 items-center gap-2 rounded-sm px-2 text-left font-sans text-body text-text transition-colors duration-instant hover:bg-accent-ghost",
            store.id === currentId && "bg-accent-soft hover:bg-accent-soft"
          )}
        >
          <span className="min-w-0 flex-1 truncate">{store.name}</span>
          <span className="font-mono text-caption text-text-muted">{store.code}</span>
          {store.id === currentId && <CheckIcon className="h-4 w-4 text-accent" aria-hidden="true" />}
        </button>
      ))}
      {canCreate && (
        <Button variant="ghost" size="sm" icon={PlusIcon} className="justify-start" onClick={() => setCreating(true)}>
          New store
        </Button>
      )}
      {creating && <CreateStoreDialog onClose={() => setCreating(false)} />}
    </div>
  );
}
