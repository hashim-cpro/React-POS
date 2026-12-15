import { useMemo } from "react";
import cx from "../../../lib/cx";
import { groupRows } from "../../../lib/rowOrder";
import { bucketValue, formatFilterKey } from "./fields";
import { isNumericField } from "./fieldTypes";
import { rowSummary } from "./rowSummary";
import RowStatus from "./RowStatus";
import MessagePanel from "./MessagePanel";

export default function BoardLayout({ listView, cursorKey, selected, onRowClick, message }) {
  const { rows, read, fields, fieldsById, view, list } = listView;
  const laneField = fieldsById[view.board?.field] ?? fields.find((field) => field.type === "select") ?? fields.find((field) => !isNumericField(field));
  const lanes = useMemo(() => groupRows(rows, (row) => bucketValue(laneField, read(row, laneField.id)) ?? ""), [rows, read, laneField]);
  const summarize = rowSummary(listView);

  if (!rows.length) return <MessagePanel>{message}</MessagePanel>;

  return (
    <div className="flex min-h-0 flex-1 gap-3 overflow-x-auto pb-1">
      {lanes.map((lane) => (
        <section key={lane.key} aria-label={formatFilterKey(laneField, lane.key)} className="flex w-[260px] shrink-0 flex-col rounded-lg border bg-surface-sunken">
          <header className="flex items-center gap-2 px-3 py-2.5 font-sans text-label-sm font-semibold text-text">
            <span className="truncate">{formatFilterKey(laneField, lane.key) || "None"}</span>
            <span className="font-normal tabular-nums text-text-muted">{lane.rows.length}</span>
          </header>
          <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 pb-2">
            {lane.rows.map((row) => {
              const { title, figure, meta, status } = summarize(row);
              return (
                <li
                  key={row.id}
                  data-row={row.id}
                  onClick={(event) => onRowClick(row, event)}
                  className={cx(
                    "flex cursor-pointer flex-col gap-1.5 rounded-md border bg-surface p-3 shadow-card transition-colors duration-instant hover:border-border-strong",
                    selected.has(row.id) && "bg-accent-soft",
                    cursorKey === row.id && "border-focus shadow-[0_0_0_1px_var(--focus)]"
                  )}
                >
                  <span className="line-clamp-2 font-text text-product-sm text-text">{title}</span>
                  {meta && <span className="truncate font-sans text-caption text-text-muted">{meta}</span>}
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-sans text-label-sm font-semibold tabular-nums text-text">{figure}</span>
                    <RowStatus status={status} />
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <span className="sr-only">{list.label} board by {laneField.name}</span>
    </div>
  );
}
