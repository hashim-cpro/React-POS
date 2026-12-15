import cx from "../../../lib/cx";
import FlashOverlay from "./FlashOverlay";

export default function GridCell({ pulse, className, children }) {
  return (
    <td className={cx("relative isolate h-row-compact border-t px-3 font-text text-table-sm text-text-secondary", className)}>
      {pulse !== undefined && <FlashOverlay pulse={pulse} />}
      {children}
    </td>
  );
}
