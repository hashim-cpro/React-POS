import cx from "../../../lib/cx";
import { rowSummary } from "./rowSummary";
import RowStatus from "./RowStatus";
import MessagePanel from "./MessagePanel";

export default function ListLayout({ listView, cursorKey, selected, onRowClick, message }) {
  const summarize = rowSummary(listView);
  return (
    <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border bg-surface shadow-card">
      {listView.rows.length ? (
        <ul>
          {listView.rows.map((row) => {
            const { title, figure, meta, status } = summarize(row);
            return (
              <li
                key={row.id}
                data-row={row.id}
                onClick={(event) => onRowClick(row, event)}
                className={cx(
                  "flex h-row-compact cursor-pointer items-center gap-3 border-t px-4 font-sans text-body-sm first:border-t-0",
                  selected.has(row.id) ? "bg-accent-soft" : "hover:bg-accent-ghost",
                  cursorKey === row.id && "shadow-[inset_0_0_0_2px_var(--focus)]"
                )}
              >
                <span className="min-w-0 max-w-[45%] truncate font-text font-bold text-text">{title}</span>
                <span className="min-w-0 flex-1 truncate text-text-muted">{meta}</span>
                <RowStatus status={status} />
                <span className="w-24 text-right font-medium tabular-nums text-text">{figure}</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <MessagePanel framed={false}>{message}</MessagePanel>
      )}
    </div>
  );
}
