import { useRef, useState } from "react";
import usePointerDrag from "../hooks/usePointerDrag";
import { MIN_COLUMN_WIDTH, contentWidth } from "./dataTableColumns";

export default function useColumnDrag({ columns, density, scrollRef, tableRef, setLiveWidths, onColumnResize, onColumnMove }) {
  const [dropX, setDropX] = useState(null);
  const dropIndex = useRef(null);

  const resize = usePointerDrag({
    onMove: (payload, _, delta) => setLiveWidths((current) => ({ ...current, [payload.id]: Math.max(MIN_COLUMN_WIDTH, payload.width + delta.x) })),
    onEnd: (payload) => {
      setLiveWidths((current) => {
        const width = current[payload.id];
        if (width) onColumnResize(payload.column, width);
        return {};
      });
    },
  });

  const movable = columns.filter((column) => !column.pinned);
  const move = usePointerDrag({
    onMove: (column, event) => {
      const heads = [...tableRef.current.querySelectorAll("thead th[data-col]")].filter((head) => movable.some((entry) => entry.id === head.dataset.col && entry.id !== column.id));
      const scrollBox = scrollRef.current.getBoundingClientRect();
      const before = heads.find((head) => {
        const rect = head.getBoundingClientRect();
        return event.clientX < rect.left + rect.width / 2;
      });
      const pinnedCount = columns.filter((entry) => entry.pinned && entry.id !== column.id).length;
      const lastRect = heads.at(-1)?.getBoundingClientRect();
      const x = before ? before.getBoundingClientRect().left : lastRect ? lastRect.right : event.clientX;
      dropIndex.current = pinnedCount + (before ? heads.indexOf(before) : heads.length);
      setDropX(x - scrollBox.left + scrollRef.current.scrollLeft);
    },
    onEnd: (column) => {
      setDropX(null);
      if (dropIndex.current !== null) onColumnMove(column, dropIndex.current);
      dropIndex.current = null;
    },
  });

  const fit = (column) => {
    const cells = [...tableRef.current.querySelectorAll(`[data-col="${CSS.escape(column.id)}"]`)];
    const padding = density === "compact" ? 24 : 32;
    const widest = Math.max(...cells.map((cell) => contentWidth(cell.tagName === "TH" ? cell.firstElementChild : cell)));
    onColumnResize(column, Math.max(MIN_COLUMN_WIDTH, Math.ceil(widest + padding + 4)));
  };

  return { dropX, resize, move, fit };
}
