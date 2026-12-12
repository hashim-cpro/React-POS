import cx from "../lib/cx";
import { tones } from "./tones";

export default function Badge({ tone, className, children }) {
  return <span className={cx("inline-flex rounded-full px-2 text-xs font-semibold", className, tones[tone])}>{children}</span>;
}
