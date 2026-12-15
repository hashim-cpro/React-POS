import cx from "../../lib/cx";
import { softTones } from "./tones";

export default function Badge({ tone = "neutral", dot = true, className, children }) {
  return (
    <span
      className={cx(
        "inline-flex h-[22px] items-center gap-1.5 whitespace-nowrap rounded-xs px-2 font-sans text-caption font-medium",
        softTones[tone],
        className
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </span>
  );
}
