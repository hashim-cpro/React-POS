import { useCallback, useMemo, useState } from "react";

export default function useRowSelection(rows) {
  const [selected, setSelected] = useState(() => new Set());
  const [anchorId, setAnchorId] = useState(null);

  const visibleIds = useMemo(() => rows.map((row) => row.id), [rows]);
  const live = useMemo(() => new Set(visibleIds.filter((id) => selected.has(id))), [visibleIds, selected]);

  const toggle = useCallback((id) => {
    setAnchorId(id);
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const extendTo = useCallback(
    (id) => {
      const from = visibleIds.indexOf(anchorId ?? id);
      const to = visibleIds.indexOf(id);
      if (from === -1 || to === -1) return toggle(id);
      const [start, end] = from < to ? [from, to] : [to, from];
      setSelected((current) => new Set([...current, ...visibleIds.slice(start, end + 1)]));
    },
    [visibleIds, anchorId, toggle]
  );

  const add = useCallback((ids) => setSelected((current) => new Set([...current, ...ids])), []);
  const clear = useCallback(() => setSelected(new Set()), []);
  const selectAll = useCallback(() => setSelected(new Set(visibleIds)), [visibleIds]);

  const allState = live.size === 0 ? "none" : live.size === visibleIds.length ? "all" : "some";
  const selectedRows = useMemo(() => rows.filter((row) => live.has(row.id)), [rows, live]);

  return { selected: live, selectedRows, allState, toggle, extendTo, add, clear, selectAll, setAnchorId };
}
