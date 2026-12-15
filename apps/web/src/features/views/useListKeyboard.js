import { listShortcuts, shortcuts } from "../../app/shortcuts";
import useShortcut from "../../hooks/useShortcut";

const ARROWS = [listShortcuts.extendUp, listShortcuts.extendDown, listShortcuts.rowUp, listShortcuts.rowDown];
const LETTERS = [listShortcuts.rowUpLetter, listShortcuts.rowDownLetter];
const STEPS = {
  [listShortcuts.extendUp]: -1,
  [listShortcuts.extendDown]: 1,
  [listShortcuts.rowUp]: -1,
  [listShortcuts.rowDown]: 1,
  [listShortcuts.rowUpLetter]: -1,
  [listShortcuts.rowDownLetter]: 1,
};
const TABLE_KEYS = [listShortcuts.selectAll, listShortcuts.selectRow, listShortcuts.openRow, listShortcuts.deleteRows, listShortcuts.foldGroup, listShortcuts.unfoldGroup];

export default function useListKeyboard({ listView, rows, cursorId, setCursorId, selection, groupOf, setCollapsed, scrollRef, searchRef, tableFocused, onOpen, onDelete, onAdjust, onPopup, popupOpen }) {
  const { actions } = listView;
  const cursorIndex = rows.findIndex((row) => row.id === cursorId);
  const cursorRow = rows[cursorIndex];

  const move = (event, combo) => {
    if (!rows.length) return;
    const next = rows[Math.min(Math.max(0, (cursorIndex === -1 ? (STEPS[combo] > 0 ? -1 : rows.length) : cursorIndex) + STEPS[combo]), rows.length - 1)];
    setCursorId(next.id);
    if (combo === listShortcuts.extendUp || combo === listShortcuts.extendDown) selection.extendTo(next.id);
    if (event.target === searchRef.current) scrollRef.current?.focus({ preventScroll: true });
  };

  const inListFields = (target) => target === searchRef.current;
  const idle = !popupOpen;

  useShortcut(ARROWS, move, { inFields: inListFields, enabled: idle });
  useShortcut(LETTERS, move, { enabled: idle });

  useShortcut(
    TABLE_KEYS,
    (event, combo) => {
      if (combo === listShortcuts.selectAll) selection.selectAll();
      if (!cursorRow) return;
      if (combo === listShortcuts.selectRow) selection.toggle(cursorRow.id);
      if (combo === listShortcuts.openRow) onOpen?.(cursorRow);
      if (combo === listShortcuts.deleteRows) onDelete?.(selection.selectedRows.length ? selection.selectedRows : [cursorRow]);
      const group = groupOf(cursorRow);
      if (group === undefined) return;
      if (combo === listShortcuts.foldGroup) setCollapsed((current) => new Set([...current, group]));
      if (combo === listShortcuts.unfoldGroup) setCollapsed((current) => new Set([...current].filter((key) => key !== group)));
    },
    { enabled: tableFocused && idle }
  );

  useShortcut(listShortcuts.adjustStock, () => cursorRow && onAdjust?.(cursorRow), { enabled: Boolean(onAdjust) && idle });
  useShortcut(listShortcuts.exportRows, () => actions.exportRows(), { enabled: idle });
  useShortcut([listShortcuts.nextView, listShortcuts.previousView], (_, combo) => actions.cycleView(combo === listShortcuts.nextView ? 1 : -1), { enabled: idle });
  useShortcut([listShortcuts.viewOptions, listShortcuts.columnsPanel], (_, combo) => onPopup(combo === listShortcuts.viewOptions ? "options" : "columns"), { enabled: idle });
  useShortcut(shortcuts.close, selection.clear, { enabled: selection.selected.size > 0 && idle, inFields: false });

  const onSearchKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      if (event.currentTarget.value) actions.setQuery("");
      else actions.clearFilters();
    }
    if (event.key === "Enter" && cursorRow) {
      event.preventDefault();
      onOpen?.(cursorRow);
    }
  };

  return { cursorRow, onSearchKeyDown };
}
