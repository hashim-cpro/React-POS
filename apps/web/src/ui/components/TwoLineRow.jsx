import { useRef } from "react";
import cx from "../../lib/cx";

const LONG_PRESS_MS = 500;

export default function TwoLineRow({ title, figure, meta, status, selected = false, onClick, onLongPress, className }) {
  const pressTimer = useRef(null);
  const startPress = () => {
    if (onLongPress) pressTimer.current = setTimeout(onLongPress, LONG_PRESS_MS);
  };
  const endPress = () => clearTimeout(pressTimer.current);
  return (
    <li
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onClick && ((event) => event.key === "Enter" && onClick(event))}
      onPointerDown={startPress}
      onPointerUp={endPress}
      onPointerLeave={endPress}
      onContextMenu={onLongPress && ((event) => event.preventDefault())}
      className={cx(
        "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 border-t px-4 py-2.5 first:border-t-0 focus-visible:-outline-offset-2",
        selected ? "bg-accent-soft" : "bg-surface",
        onClick && "cursor-pointer active:bg-accent-ghost",
        className
      )}
    >
      <span className="min-w-0 truncate font-sans text-title-3 text-text">{title}</span>
      <span className="text-right font-sans text-title-3 tabular-nums text-text">{figure}</span>
      <span className="min-w-0 truncate font-sans text-caption text-text-muted">{meta}</span>
      <span className="justify-self-end">{status}</span>
    </li>
  );
}
