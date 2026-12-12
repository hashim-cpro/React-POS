import { ArrowDownIcon, ArrowUpIcon } from "@heroicons/react/24/outline";

export default function SortArrow({ direction }) {
  const Arrow = direction === "asc" ? ArrowUpIcon : ArrowDownIcon;
  return <Arrow className="h-4 w-4 ml-1" />;
}
