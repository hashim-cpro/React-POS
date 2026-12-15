import Popup from "../../components/Popup";
import ColumnMenu from "./ColumnMenu";
import FilterEditor from "./FilterEditor";
import NewColumnMenu from "./NewColumnMenu";
import ViewOptionsMenu from "./ViewOptionsMenu";

export default function ListPopups({ listView, popup, setPopup, onClose, onNewField, onInsert }) {
  if (!popup) return null;
  const { kind, anchor } = popup;

  if (kind === "options" || kind === "columns") {
    return (
      <Popup anchor={anchor} placement={popup.placement} onClose={onClose}>
        <ViewOptionsMenu listView={listView} startPanel={kind === "columns" ? "columns" : "main"} onNewColumn={() => onNewField("text", "")} onClose={onClose} />
      </Popup>
    );
  }

  if (kind === "columnMenu") {
    return (
      <Popup anchor={anchor} onClose={onClose}>
        <ColumnMenu
          listView={listView}
          column={popup.column}
          locked={Boolean(listView.view.locked)}
          onFilter={() => setPopup({ ...popup, kind: "filter", field: popup.column.fieldDef })}
          onInsert={(side) => onInsert(popup.column, side)}
          onClose={onClose}
        />
      </Popup>
    );
  }

  if (kind === "filter") {
    return (
      <Popup anchor={anchor} onClose={onClose}>
        <FilterEditor listView={listView} field={popup.field} onDone={onClose} />
      </Popup>
    );
  }

  if (kind === "newColumn") {
    return (
      <Popup anchor={anchor} placement="end" onClose={onClose}>
        <NewColumnMenu
          listView={listView}
          onShowField={(field) => {
            listView.actions.showColumn(field.id, popup.atIndex);
            onClose();
          }}
          onNewField={(type, name) => onNewField(type, name, popup.atIndex)}
        />
      </Popup>
    );
  }

  return null;
}
