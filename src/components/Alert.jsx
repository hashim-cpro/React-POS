import cx from "../lib/cx";
import { tones } from "./tones";

export default function Alert({ tone = "error", className, children }) {
  return <div className={cx(tones[tone], className)}>{children}</div>;
}
