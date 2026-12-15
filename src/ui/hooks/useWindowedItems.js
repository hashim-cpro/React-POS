import { useEffect, useMemo, useState } from "react";

const OVERSCAN = 12;

const lastOffsetAtOrBefore = (offsets, position) => {
  let low = 0;
  let high = offsets.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (offsets[middle] <= position) low = middle;
    else high = middle - 1;
  }
  return low;
};

export default function useWindowedItems(scrollRef, items, heightOf, enabled = true) {
  const [viewport, setViewport] = useState({ top: 0, height: 800 });

  useEffect(() => {
    const element = scrollRef.current;
    if (!element || !enabled) return undefined;
    const update = () => setViewport({ top: element.scrollTop, height: element.clientHeight });
    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [scrollRef, enabled]);

  const offsets = useMemo(() => {
    const list = [0];
    items.forEach((item) => list.push(list.at(-1) + heightOf(item)));
    return list;
  }, [items, heightOf]);

  if (!enabled) return { start: 0, end: items.length, before: 0, after: 0, offsets };

  const firstVisible = lastOffsetAtOrBefore(offsets, viewport.top);
  const lastVisible = lastOffsetAtOrBefore(offsets, viewport.top + viewport.height);
  const start = Math.max(0, firstVisible - OVERSCAN);
  const end = Math.min(items.length, lastVisible + 1 + OVERSCAN);
  return { start, end, before: offsets[start], after: offsets.at(-1) - offsets[end], offsets };
}
