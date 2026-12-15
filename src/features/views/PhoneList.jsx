import { useState } from "react";
import TwoLineRow from "../../components/TwoLineRow";
import { formatFilterKey } from "./fields";
import { phoneConfig, rowSummary } from "./rowSummary";
import RowStatus from "./RowStatus";
import SortFieldsSheet from "./SortFieldsSheet";
import { sortArrow } from "./viewModel";
import MessagePanel from "./MessagePanel";

const countText = (count, noun) => `${count} ${count === 1 ? noun.one : noun.many}`;

export default function PhoneList({ listView, selected, onRowClick, onLongPress, message }) {
  const { rows, groups, groupField, fieldsById, list, view } = listView;
  const [sheetOpen, setSheetOpen] = useState(false);
  const config = phoneConfig(listView);
  const summarize = rowSummary(listView);
  const sort = view.sort?.[0];
  const metaNames = (config.meta ?? []).map((id) => fieldsById[id]?.name.toLowerCase()).filter(Boolean);
  const sections = groups ?? [{ key: null, rows }];

  return (
    <div className="-mx-3 flex flex-col sm:-mx-4">
      <button
        type="button"
        onClick={() => setSheetOpen(true)}
        className="sticky top-0 z-[2] flex h-[34px] items-center gap-2 border-y bg-surface-sunken px-4 text-left font-sans text-overline uppercase text-text-muted"
      >
        <b className="shrink-0 font-semibold text-text">{fieldsById[list.keyField]?.name}</b>
        <span className="min-w-0 truncate">{metaNames.length > 0 && `· ${metaNames.join(" · ")}`}</span>
        {sort && fieldsById[sort.field] && (
          <span className="min-w-0 truncate">
            {fieldsById[sort.field].name}
            <span className="ml-0.5 font-bold text-accent-text">{sortArrow(sort.dir)}</span>
          </span>
        )}
        <span className="ml-auto min-w-0 truncate">
          <b className="font-semibold text-text">{fieldsById[config.figure]?.name}</b> · Sort · Fields
        </span>
      </button>
      {!rows.length && <MessagePanel framed={false}>{message}</MessagePanel>}
      {sections.map((section) => (
        <section key={section.key ?? "all"}>
          {section.key !== null && (
            <h3 className="sticky top-[34px] z-[1] flex justify-between border-t bg-surface-sunken px-4 py-2 font-sans text-label-sm font-semibold text-text">
              <span>
                {formatFilterKey(groupField, section.key)} · {countText(section.rows.length, list.noun)}
              </span>
            </h3>
          )}
          <ul>
            {section.rows.map((row) => {
              const { title, figure, meta, status } = summarize(row);
              return (
                <TwoLineRow
                  key={row.id}
                  title={title}
                  figure={figure}
                  meta={meta}
                  status={<RowStatus status={status} />}
                  selected={selected.has(row.id)}
                  onClick={(event) => onRowClick(row, event)}
                  onLongPress={() => onLongPress(row)}
                  className="first:border-t"
                />
              );
            })}
          </ul>
        </section>
      ))}
      {sheetOpen && <SortFieldsSheet listView={listView} onClose={() => setSheetOpen(false)} />}
    </div>
  );
}
