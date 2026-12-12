import { Link } from "react-router-dom";
import cx from "../lib/cx";
import { textTones } from "./tones";

export default function StatTile({ label, value, context, valueTone = "default", contextTone = "muted", to }) {
  const Tag = to ? Link : "div";
  return (
    <Tag
      to={to}
      className="block min-w-0 rounded-lg border bg-surface p-4 shadow-card transition-colors duration-fast hover:border-border-strong contrast:border-border lg:p-5"
    >
      <p className="font-sans text-caption text-text-muted">{label}</p>
      <p className={cx("mb-1 mt-1.5 truncate font-sans text-figure-lg", textTones[valueTone])}>{value}</p>
      {context && <p className={cx("truncate font-sans text-caption font-medium", textTones[contextTone])}>{context}</p>}
    </Tag>
  );
}
