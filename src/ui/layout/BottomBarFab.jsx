import { Link } from "react-router-dom";
import EntryIcon from "./EntryIcon";

export default function BottomBarFab({ entry, active }) {
  return (
    <Link
      to={entry.to}
      aria-label={entry.label}
      aria-current={active ? "page" : undefined}
      className="-mt-3.5 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-accent shadow-fab"
    >
      <EntryIcon icon={entry.icon} filled={active} className="h-6 w-6 text-on-accent" />
    </Link>
  );
}
