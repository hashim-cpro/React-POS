import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import cx from "../lib/cx";
import Input from "./Input";

export default function SearchInput({ className, ...props }) {
  return (
    <div className={cx("relative flex-1", className)}>
      <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-content-subtle" />
      <Input type="search" className="pl-10" {...props} />
    </div>
  );
}
