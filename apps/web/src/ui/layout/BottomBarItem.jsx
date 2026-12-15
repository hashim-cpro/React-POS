import { Link } from "react-router-dom";
import cx from "../../lib/cx";
import EntryIcon from "./EntryIcon";

export default function BottomBarItem({ as: Tag = Link, label, icon, active = false, ...props }) {
  return (
    <Tag
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cx(
        "flex h-[60px] min-w-touch-min flex-col items-center justify-center gap-1 font-sans text-nav font-medium",
        active ? "text-accent-text" : "text-text-placeholder"
      )}
      {...props}
    >
      <EntryIcon icon={icon} filled={active} className={cx("h-6 w-6", active ? "text-accent" : "text-text-placeholder")} />
      {active && <span>{label}</span>}
    </Tag>
  );
}
