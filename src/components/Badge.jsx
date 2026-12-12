import cx from "../lib/cx";
import { tones } from "./tones";

export default function Badge({ tone = "neutral", children }) {
  return (
    <span className={cx("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold", tones[tone].soft)}>
      {children}
    </span>
  );
}
