import { Link } from "react-router-dom";
import cx from "../../lib/cx";
import { textTones } from "./tones";

export default function StatTile({ label, value, context, valueTone = "default", to }) {
  const Tag = to ? Link : "div";
  return (
    <Tag
      to={to}
      className={cx(
        "block min-w-0 rounded-lg border bg-surface p-4 shadow-card contrast:border-border lg:p-6",
        to && "transition-colors duration-instant hover:border-border-strong"
      )}
    >
      <p className="flex items-center gap-1.5 font-sans text-caption text-text-muted">{label}</p>
      <p className={cx("mb-1 mt-1.5 truncate font-sans text-figure-lg tabular-nums", textTones[valueTone])}>{value}</p>
      {typeof context === "string" ? <p className="truncate font-sans text-caption font-medium text-text-muted">{context}</p> : context}
    </Tag>
  );
}
