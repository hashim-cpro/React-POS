import { useCallback, useLayoutEffect, useRef, useState } from "react";

const THRESHOLD = 4;

export default function usePointerDrag({ onStart, onMove, onEnd, axis = "x" }) {
  const handlers = useRef({ onStart, onMove, onEnd });
  const dragged = useRef(false);
  const [dragging, setDragging] = useState(null);

  useLayoutEffect(() => {
    handlers.current = { onStart, onMove, onEnd };
  });

  const onPointerDown = useCallback(
    (event, payload) => {
      if (event.button !== 0 || event.pointerType === "touch") return;
      const start = { x: event.clientX, y: event.clientY };
      let active = false;
      dragged.current = false;
      const move = (moveEvent) => {
        const delta = { x: moveEvent.clientX - start.x, y: moveEvent.clientY - start.y };
        if (!active && Math.abs(axis === "x" ? delta.x : delta.y) < THRESHOLD) return;
        if (!active) {
          active = true;
          dragged.current = true;
          setDragging(payload ?? true);
          handlers.current.onStart?.(payload, event);
        }
        moveEvent.preventDefault();
        handlers.current.onMove?.(payload, moveEvent, delta);
      };
      const up = (upEvent) => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        if (!active) return;
        setDragging(null);
        handlers.current.onEnd?.(payload, upEvent);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    },
    [axis]
  );

  const consumeClick = useCallback(() => {
    const was = dragged.current;
    dragged.current = false;
    return was;
  }, []);

  return { onPointerDown, dragging, consumeClick };
}
