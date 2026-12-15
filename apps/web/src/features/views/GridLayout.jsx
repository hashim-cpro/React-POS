import MessagePanel from "./MessagePanel";

export default function GridLayout({ listView, renderTile, cursorKey, message }) {
  const { rows } = listView;
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-0.5">
      {rows.length ? (
        <div className="tile-grid grid gap-3">{rows.map((row) => renderTile(row, row.id === cursorKey))}</div>
      ) : (
        <MessagePanel>{message}</MessagePanel>
      )}
    </div>
  );
}
