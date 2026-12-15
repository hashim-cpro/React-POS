import { ChevronDownIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import cx from "../../lib/cx";
import { HEADER_TOP } from "./tableStyles";

export default function TableGroupRow({ group, span, trailingSpan, collapsed, cursor, onToggle }) {
  const Chevron = collapsed ? ChevronRightIcon : ChevronDownIcon;
  const cell = cx("sticky z-[1] h-[38px] border-t bg-surface-sunken font-sans text-label-sm font-semibold text-text", HEADER_TOP);
  return (
    <tr onClick={() => onToggle(group.key)} aria-expanded={!collapsed} className="cursor-pointer">
      <td colSpan={span} className={cx(cell, "px-3", cursor && "shadow-[inset_2px_2px_0_var(--focus),inset_0_-2px_0_var(--focus)]")}>
        <span className="sticky left-3 inline-flex items-center gap-2">
          <Chevron className="h-4 w-4 text-text-muted" aria-hidden="true" />
          {group.label}
          {group.meta && <span className="ml-2.5 font-normal text-text-muted">{group.meta}</span>}
        </span>
      </td>
      {group.cells.map(({ id, content }) => (
        <td key={id} className={cx(cell, "px-3 text-right tabular-nums")}>
          {content}
        </td>
      ))}
      {trailingSpan > 0 && <td colSpan={trailingSpan} className={cell} />}
    </tr>
  );
}
