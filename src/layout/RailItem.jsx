import { Link } from "react-router-dom";
import KeyCombo from "../components/KeyCombo";
import cx from "../lib/cx";
import NavIcon from "./NavIcon";

export default function RailItem({ item, active, divided }) {
  return (
    <Link
      to={item.path}
      aria-current={active ? "page" : undefined}
      className={cx(
        "relative my-[5px] flex h-[60px] w-[68px] flex-col items-center justify-center gap-1 rounded-sm font-sans text-nav-compact lg:h-rail-item-height lg:w-rail-item lg:text-nav",
        "before:absolute before:-top-[5px] before:left-1/2 before:w-[52px] before:-translate-x-1/2 before:border-t-[0.6px] before:border-rail-divider lg:before:w-[72px]",
        !divided && "before:hidden",
        active ? "text-on-accent transition-colors delay-[calc(var(--dur-rail)*0.65)] duration-fast" : "text-text hover:bg-accent-ghost"
      )}
    >
      <span className="flex h-rail-disc w-rail-disc items-center justify-center rounded-full bg-surface">
        <NavIcon name={item.icon} className="w-rail-icon fill-icon" />
      </span>
      <span className="relative z-[2]">{item.label}</span>
      <KeyCombo combo={item.shortcut} joined className="absolute right-1 top-1 z-[2] scale-90 opacity-0 transition duration-fast keys:scale-100 keys:opacity-100" />
    </Link>
  );
}
