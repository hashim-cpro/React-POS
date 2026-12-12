import { UserIcon } from "@heroicons/react/24/solid";
import cx from "../lib/cx";
import Thumbnail from "./Thumbnail";

const sizes = { sm: "h-8 w-8", md: "h-16 w-16", lg: "h-40 w-40" };

export default function Avatar({ src, size = "sm", className }) {
  return (
    <Thumbnail
      src={src}
      alt="Profile picture"
      fallbackIcon={UserIcon}
      className={cx("rounded-full ring-2 ring-primary/40", sizes[size], className)}
    />
  );
}
