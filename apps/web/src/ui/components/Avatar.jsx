import { UserIcon } from "@heroicons/react/24/outline";
import cx from "../../lib/cx";
import monogram from "../../lib/monogram";

const sizes = {
  sm: "h-8 w-8 text-caption",
  md: "h-14 w-14 text-title-3",
  lg: "h-40 w-40 text-display",
};

export default function Avatar({ url, name = "", size = "sm", className }) {
  const box = cx(
    "flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-accent bg-accent-soft font-sans font-semibold text-accent-text",
    sizes[size],
    className
  );
  if (url) return <img src={url} alt={name} className={cx(box, "object-cover")} />;
  const initials = monogram(name);
  return <span className={box}>{initials || <UserIcon className="h-1/2 w-1/2" aria-hidden="true" />}</span>;
}
