import { useSelector } from "react-redux";
import Button from "../../components/Button";
import Money from "../../components/Money";
import { selectCartSummary } from "./cartSlice";

export default function CartBar({ onOpen }) {
  const { total, count } = useSelector(selectCartSummary);
  if (count === 0) return null;

  return (
    <div className="fixed bottom-[calc(var(--size-bottombar)+14px+env(safe-area-inset-bottom))] left-3 right-3 z-sticky flex items-center gap-3 rounded-lg border bg-surface p-2 pl-4 shadow-popover md:bottom-4 md:left-[calc(var(--size-rail-compact)+21px)] md:right-4 lg:hidden">
      <div className="flex min-w-0 flex-col">
        <span className="font-sans text-caption text-text-muted">
          {count} {count === 1 ? "item" : "items"}
        </span>
        <Money value={total} className="text-cart-label text-text" />
      </div>
      <Button variant="primary" size="lg" className="ml-auto" onClick={onOpen}>
        View sale
      </Button>
    </div>
  );
}
