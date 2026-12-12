import cx from "../lib/cx";
import { tones } from "./tones";

export default function Alert({ tone = "danger", className, children }) {
  return (
    <div role="alert" className={cx("whitespace-pre-line rounded-card p-3 text-sm", tones[tone].soft, className)}>
      {children}
    </div>
  );
}
