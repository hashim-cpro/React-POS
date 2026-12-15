import cx from "../../lib/cx";
import { densityHeads } from "./tableStyles";

export default function DataTableFoot({ columns, density, footer, selectable, hasTrailing }) {
  return (
    <tfoot>
      <tr>
        {selectable && <td style={{ left: 0 }} className="sticky bottom-0 z-[3] h-11 border-t border-border-strong bg-surface-sunken" />}
        {columns.map((column, index) => (
          <td
            key={column.id}
            style={column.left !== undefined ? { left: column.left } : undefined}
            className={cx(
              "sticky bottom-0 h-11 overflow-hidden text-ellipsis whitespace-nowrap border-t border-border-strong bg-surface-sunken font-sans text-label-sm font-semibold text-text",
              densityHeads[density],
              column.left !== undefined ? "z-[3]" : "z-[1]",
              column.numeric && "text-right tabular-nums",
              column.edge && "shadow-[1px_0_0_var(--border-strong)]",
              column.fresh && "![background:linear-gradient(var(--accent-ghost),var(--accent-ghost)),var(--surface-sunken)]"
            )}
          >
            {index === 0 ? footer.label : footer.cells?.[column.id]}
          </td>
        ))}
        {hasTrailing && <td className="sticky bottom-0 z-[1] h-11 border-t border-border-strong bg-surface-sunken" />}
      </tr>
    </tfoot>
  );
}
