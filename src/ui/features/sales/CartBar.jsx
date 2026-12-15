import { useSelector } from "react-redux";
import Button from "../../components/Button";
import { countLabel, formatMoney } from "../../../lib/format";
import { selectCartSummary } from "./cartSlice";

export default function CartBar({ label, onOpen }) {
  const { total, count } = useSelector(selectCartSummary);
  if (count === 0) return null;

  return (
    <div className="fixed inset-x-2 bottom-[calc(var(--size-bottombar)+14px+env(safe-area-inset-bottom))] z-sticky md:bottom-4 md:left-[calc(var(--size-rail-compact)+21px)] md:right-4 @lg:hidden">
      <Button variant="primary" size="xl" block onClick={onOpen} className="justify-between shadow-popover">
        <span className="inline-flex h-[22px] items-center rounded-xs bg-[color-mix(in_srgb,var(--on-accent)_20%,transparent)] px-2 font-sans text-caption font-medium">
          {countLabel(count, "item")}
        </span>
        {label}
        <b className="font-semibold tabular-nums">{formatMoney(total)}</b>
      </Button>
    </div>
  );
}
