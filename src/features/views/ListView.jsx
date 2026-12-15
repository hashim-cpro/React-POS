import { useCallback, useMemo, useRef, useState } from "react";
import BulkBar from "../../components/BulkBar";
import Popup from "../../components/Popup";
import useAutoFocus from "../../hooks/useAutoFocus";
import useFocusWithin from "../../hooks/useFocusWithin";
import useMediaQuery from "../../hooks/useMediaQuery";
import useSearchFocus from "../../hooks/useSearchFocus";
import cx from "../../lib/cx";
import BoardLayout from "./BoardLayout";
import ChartLayout from "./ChartLayout";
import ColumnMenu from "./ColumnMenu";
import { bucketValue } from "./fields";
import FilterBar from "./FilterBar";
import FilterEditor from "./FilterEditor";
import GridLayout from "./GridLayout";
import ListFootBar from "./ListFootBar";
import ListLayout from "./ListLayout";
import ListMessage from "./ListMessage";
import NewColumnMenu from "./NewColumnMenu";
import NewFieldDialog from "./NewFieldDialog";
import PhoneList from "./PhoneList";
import TableLayout from "./TableLayout";
import useListKeyboard from "./useListKeyboard";
import useRowSelection from "./useRowSelection";
import ViewOptionsMenu from "./ViewOptionsMenu";
import ViewTabs from "./ViewTabs";

const PHONE = "(max-width: 599px)";

export default function ListView({
  listView,
  searchRef: externalSearchRef,
  actions: pageActions,
  cells,
  renderTile,
  onOpen,
  onDelete,
  onAdjust,
  bulkActions,
  footFigure,
  footHint,
  groupMeta,
  rowTone,
  rowAction,
  leadRows,
  status = "ready",
  onRetry,
  emptyState,
  filterExtra,
  autoFocus = true,
}) {
  const { view, rows, groups, groupField, read, actions } = listView;
  const ownSearchRef = useRef(null);
  const searchRef = externalSearchRef ?? ownSearchRef;
  const scrollRef = useRef(null);
  const optionsRef = useRef(null);
  const viewButtonRef = useRef(null);
  const [popup, setPopup] = useState(null);
  const [preview, setPreview] = useState(null);
  const [newField, setNewField] = useState(null);
  const [collapsed, setCollapsed] = useState(() => new Set());
  const [cursorId, setCursorId] = useState(null);
  const isPhone = useMediaQuery(PHONE);
  const tableFocused = useFocusWithin(scrollRef);

  const visibleRows = useMemo(() => (groups ? groups.flatMap((group) => (collapsed.has(group.key) ? [] : group.rows)) : rows), [groups, rows, collapsed]);
  const selection = useRowSelection(visibleRows);
  const closePopup = useCallback(() => setPopup(null), []);

  const openPopup = (kind, anchor, placement = "start") => setPopup({ kind, anchor: anchor ?? optionsRef.current ?? viewButtonRef.current, placement });
  const groupOf = (row) => (groupField ? bucketValue(groupField, read(row, groupField.id)) ?? "" : undefined);

  const { onSearchKeyDown } = useListKeyboard({
    listView,
    rows: visibleRows,
    cursorId,
    setCursorId,
    selection,
    groupOf,
    setCollapsed,
    scrollRef,
    searchRef,
    tableFocused,
    onOpen,
    onDelete: onDelete && ((targets) => onDelete(targets, selection.clear)),
    onAdjust,
    onPopup: (kind) => openPopup(kind),
    popupOpen: Boolean(popup || newField),
  });
  useAutoFocus(searchRef, autoFocus);
  useSearchFocus(searchRef);

  const rowClick = useCallback(
    (row, event) => {
      setCursorId(row.id);
      if (event.shiftKey) selection.extendTo(row.id);
      else if (event.metaKey || event.ctrlKey) selection.toggle(row.id);
      else onOpen?.(row);
    },
    [selection, onOpen]
  );

  const startNewField = (type, name, atIndex) => {
    closePopup();
    setNewField({ type, name, atIndex });
  };

  const insertAt = (column, side) => {
    const index = listView.shownColumns.findIndex((entry) => entry.field === column.field) + (side === "right" ? 1 : 0);
    setPopup({ kind: "newColumn", anchor: popup.anchor, atIndex: index });
  };

  const updatePreview = useCallback((definition) => setPreview(definition), []);
  const message = <ListMessage listView={listView} status={status} onRetry={onRetry} emptyState={emptyState} />;
  const layout = isPhone && ["table", "list", "board"].includes(view.layout) ? "phone" : view.layout;
  const bulk = selection.selected.size > 0 && bulkActions && (
    <BulkBar
      count={selection.selected.size}
      actions={bulkActions(selection.selectedRows, selection.clear)}
      onClear={selection.clear}
      className="max-md:fixed max-md:bottom-[calc(var(--size-bottombar)+16px+env(safe-area-inset-bottom))] max-md:left-1/2 max-md:z-sticky max-md:max-w-[calc(100vw-24px)] max-md:-translate-x-1/2 md:absolute md:bottom-14 md:left-1/2 md:z-[6] md:-translate-x-1/2"
    />
  );
  const footbar = <ListFootBar listView={listView} figure={footFigure?.(rows)} hint={footHint} />;
  const menuColumn = popup?.kind === "columnMenu" ? popup.column.field : undefined;

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5">
      <ViewTabs listView={listView} optionsRef={optionsRef} optionsOpen={popup?.kind === "options"} onOptions={(anchor) => openPopup("options", anchor)}>
        {pageActions}
      </ViewTabs>
      <FilterBar
        ref={searchRef}
        listView={listView}
        viewButtonRef={viewButtonRef}
        viewMenuOpen={popup?.kind === "options" && popup.placement === "end"}
        onViewMenu={(anchor) => openPopup("options", anchor, "end")}
        onSearchKeyDown={onSearchKeyDown}
        extra={filterExtra}
      />
      <div className={cx("relative flex min-h-0 flex-1 flex-col", layout === "table" && "@max-lg:max-h-[calc(100dvh-var(--size-topbar)-96px)] @max-lg:min-h-[360px]")}>
        {layout === "table" && (
          <TableLayout
            ref={scrollRef}
            listView={listView}
            cells={cells}
            preview={preview && newField ? { ...preview, atIndex: newField.atIndex } : null}
            menuColumn={menuColumn}
            addOpen={popup?.kind === "newColumn"}
            onHeaderClick={(column, anchor) => setPopup({ kind: "columnMenu", column, anchor })}
            onAddColumn={(anchor) => setPopup({ kind: "newColumn", anchor })}
            groupMeta={groupMeta}
            collapsed={collapsed}
            onToggleGroup={(key) => setCollapsed((current) => (current.has(key) ? new Set([...current].filter((entry) => entry !== key)) : new Set([...current, key])))}
            selection={{ selected: selection.selected, allState: selection.allState, onToggle: (row, event) => (event.shiftKey ? selection.extendTo(row.id) : selection.toggle(row.id)), onToggleAll: () => (selection.allState === "all" ? selection.clear() : selection.selectAll()) }}
            cursorKey={cursorId}
            onRowClick={rowClick}
            rowTone={rowTone}
            rowAction={rowAction}
            leadRows={leadRows}
            status={status}
            message={message}
            footbar={footbar}
            overlay={bulk}
            scrollProps={{ tabIndex: 0 }}
          />
        )}
        {layout === "phone" && <PhoneList listView={listView} selected={selection.selected} onRowClick={rowClick} onLongPress={(row) => selection.toggle(row.id)} message={message} />}
        {layout === "grid" && <GridLayout listView={listView} renderTile={renderTile} cursorKey={cursorId} message={message} />}
        {layout === "list" && <ListLayout listView={listView} cursorKey={cursorId} selected={selection.selected} onRowClick={rowClick} message={message} />}
        {layout === "board" && <BoardLayout listView={listView} cursorKey={cursorId} selected={selection.selected} onRowClick={rowClick} message={message} />}
        {layout === "chart" && <ChartLayout listView={listView} message={message} />}
        {layout !== "table" && bulk}
      </div>
      {popup?.kind === "options" || popup?.kind === "columns" ? (
        <Popup anchor={popup.anchor} placement={popup.placement} onClose={closePopup}>
          <ViewOptionsMenu listView={listView} startPanel={popup.kind === "columns" ? "columns" : "main"} onNewColumn={() => startNewField("text", "")} onClose={closePopup} />
        </Popup>
      ) : null}
      {popup?.kind === "columnMenu" && (
        <Popup anchor={popup.anchor} onClose={closePopup}>
          <ColumnMenu
            listView={listView}
            column={popup.column}
            locked={Boolean(view.locked)}
            onFilter={() => setPopup({ ...popup, kind: "filter", field: popup.column.fieldDef })}
            onInsert={(side) => insertAt(popup.column, side)}
            onClose={closePopup}
          />
        </Popup>
      )}
      {popup?.kind === "filter" && (
        <Popup anchor={popup.anchor} onClose={closePopup}>
          <FilterEditor listView={listView} field={popup.field} onDone={closePopup} />
        </Popup>
      )}
      {popup?.kind === "newColumn" && (
        <Popup anchor={popup.anchor} placement="end" onClose={closePopup}>
          <NewColumnMenu
            listView={listView}
            onShowField={(field) => {
              actions.showColumn(field.id, popup.atIndex);
              closePopup();
            }}
            onNewField={(type, name) => startNewField(type, name, popup.atIndex)}
          />
        </Popup>
      )}
      {newField && (
        <NewFieldDialog
          listView={listView}
          type={newField.type}
          initialName={newField.name}
          onPreview={updatePreview}
          onCreate={(definition, everyView) => {
            actions.createField(definition, { everyView, atIndex: newField.atIndex });
            setNewField(null);
          }}
          onClose={() => setNewField(null)}
        />
      )}
    </div>
  );
}
