import { useState } from "react";

export default function useListCursor(count) {
  const [cursor, setCursor] = useState(0);
  const safeCursor = Math.min(cursor, Math.max(0, count - 1));

  const move = (event) => {
    if (!count || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return false;
    event.preventDefault();
    setCursor((safeCursor + (event.key === "ArrowDown" ? 1 : -1) + count) % count);
    return true;
  };

  return { cursor: safeCursor, setCursor, move };
}
