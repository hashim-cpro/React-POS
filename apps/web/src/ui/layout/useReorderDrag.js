import { useState } from "react";

const isNoop = (keys, drag) => {
  if (!drag || drag.beforeKey === undefined) return true;
  const index = keys.indexOf(drag.key);
  return drag.beforeKey === drag.key || drag.beforeKey === (keys[index + 1] ?? null);
};

export default function useReorderDrag(keys, onMove, enabled = true) {
  const [drag, setDrag] = useState(null);
  const pending = isNoop(keys, drag) ? undefined : drag.beforeKey;

  const finish = (event) => {
    event.preventDefault();
    if (pending !== undefined) onMove(drag.key, pending);
    setDrag(null);
  };

  const allowDrop = (event) => {
    if (drag) event.preventDefault();
  };

  const itemProps = (key) => {
    if (!enabled) return {};
    return {
      draggable: true,
      onDragStart: (event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", key);
        setDrag({ key, beforeKey: undefined });
      },
      onDragOver: (event) => {
        if (!drag) return;
        event.preventDefault();
        const rect = event.currentTarget.getBoundingClientRect();
        const after = event.clientY > rect.top + rect.height / 2;
        const beforeKey = after ? (keys[keys.indexOf(key) + 1] ?? null) : key;
        if (beforeKey !== drag.beforeKey) setDrag({ ...drag, beforeKey });
      },
      onDrop: finish,
      onDragEnd: () => setDrag(null),
    };
  };

  return {
    dragKey: drag?.key,
    gapBefore: (key) => pending !== undefined && pending === key,
    gapAtEnd: pending === null,
    gapProps: { onDragOver: allowDrop, onDrop: finish },
    itemProps,
  };
}
