import cx from "../../lib/cx";
import Skeleton from "./Skeleton";
import { densityCells } from "./tableStyles";

const ROWS = 6;
const TEXT_WIDTHS = [110, 130, 90, 120, 100, 140];
const NUMBER_WIDTHS = [30, 22, 26, 38, 18, 34];

export default function TableSkeletonRows({ columns, density, selectable, trailing }) {
  return Array.from({ length: ROWS }, (_, rowIndex) => (
    <tr key={rowIndex} aria-hidden="true">
      {selectable && (
        <td className={cx("border-t pl-3 pr-0", densityCells[density])}>
          <Skeleton width={18} className="!h-[18px] !rounded-xs" />
        </td>
      )}
      {columns.map((column, index) => (
        <td key={column.id} className={cx("border-t", densityCells[density], column.numeric && "text-right")}>
          <Skeleton width={column.numeric ? NUMBER_WIDTHS[(rowIndex + index) % ROWS] : Math.min(TEXT_WIDTHS[(rowIndex + index) % ROWS], (column.width ?? 160) - 32)} />
        </td>
      ))}
      {trailing && <td className={cx("border-t", densityCells[density])} />}
    </tr>
  ));
}
