import { ArrowDownIcon, ArrowUpIcon } from "@heroicons/react/24/outline";

export default function SortArrow({ direction }) {
  const Arrow = direction === "asc" ? ArrowUpIcon : ArrowDownIcon;
  return <Arrow className="h-3.5 w-3.5" aria-hidden="true" />;
}
