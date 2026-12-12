import { Link } from "react-router-dom";
import cx from "../lib/cx";
import NavIcon from "./NavIcon";

export default function BottomBarItem({ item, active }) {
  if (item.featured) {
    return (
      <Link
        to={item.path}
        aria-label={item.label}
        aria-current={active ? "page" : undefined}
        className="-mt-3.5 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-accent shadow-fab"
      >
        <NavIcon name={item.icon} variant={active ? "filled" : "outline"} className="w-6 fill-on-accent" />
      </Link>
    );
  }

  return (
    <Link
      to={item.path}
      aria-label={item.label}
      aria-current={active ? "page" : undefined}
      className={cx(
        "flex h-[60px] min-w-touch-min flex-col items-center justify-center gap-1 font-sans text-nav font-medium",
        active ? "text-accent-text" : "text-text-placeholder"
      )}
    >
      <NavIcon name={item.icon} variant={active ? "filled" : "outline"} className={cx("w-6", active ? "fill-accent" : "fill-text-placeholder")} />
      {active && <span>{item.label}</span>}
    </Link>
  );
}
