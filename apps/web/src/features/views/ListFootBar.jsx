import { listShortcuts } from "../../app/shortcuts";
import KeyCombo from "../../components/KeyCombo";
import TableFootBar from "../../components/TableFootBar";
import { describeSortEntry } from "./viewModel";

const DEFAULT_HINT = [
  { combos: [listShortcuts.rowUp, listShortcuts.rowDown], label: "move" },
  { combos: [listShortcuts.selectRow], label: "select" },
  { combos: [listShortcuts.openRow], label: "open" },
];

export default function ListFootBar({ listView, figure, hint = DEFAULT_HINT }) {
  const { rows, list, view, fieldsById, groupField } = listView;
  const sort = view.sort?.[0];
  const sortWords = sort ? describeSortEntry(sort, fieldsById) : "";
  return (
    <TableFootBar
      hint={hint.map(({ combos, label }) => (
        <span key={label} className="inline-flex items-center gap-1.5 after:ml-0.5 after:content-['·'] last:after:content-none">
          {combos.map((combo) => (
            <KeyCombo key={combo} combo={combo} />
          ))}
          {label}
        </span>
      ))}
    >
      <span>
        <b>{rows.length.toLocaleString("en-US")}</b> {rows.length === 1 ? list.noun.one : list.noun.many}
        {groupField && (
          <>
            {" "}
            · grouped by <b>{groupField.name.toLowerCase()}</b>
          </>
        )}
        {sortWords && ` · sorted by ${sortWords}`}
      </span>
      {figure}
    </TableFootBar>
  );
}
