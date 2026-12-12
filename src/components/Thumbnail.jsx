import { useState } from "react";
import { PhotoIcon } from "@heroicons/react/24/outline";
import cx from "../lib/cx";

export default function Thumbnail({ src, alt = "", fallbackIcon: FallbackIcon = PhotoIcon, className }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <div className={cx("flex shrink-0 items-center justify-center bg-surface-muted text-content-subtle", className)}>
        <FallbackIcon className="h-1/2 w-1/2" />
      </div>
    );
  }

  return (
    <img src={src} alt={alt} onError={() => setFailedSrc(src)} className={cx("shrink-0 object-cover", className)} />
  );
}
