import { ArrowDownIcon, ArrowUpIcon, ArrowsUpDownIcon } from "@heroicons/react/24/outline";
import cx from "../lib/cx";

export default function SortIndicator({ active, direction }) {
  const Icon = !active ? ArrowsUpDownIcon : direction === "asc" ? ArrowUpIcon : ArrowDownIcon;
  return <Icon className={cx("h-4 w-4", !active && "opacity-40")} />;
}
