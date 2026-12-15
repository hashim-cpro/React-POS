import { useCallback, useState } from "react";

export default function useSort(key, direction = "asc") {
  const [sort, setSort] = useState({ key, direction });

  const toggleSort = useCallback(
    (next) =>
      setSort((current) => ({
        key: next,
        direction: current.key === next && current.direction === "asc" ? "desc" : "asc",
      })),
    []
  );

  return [sort, toggleSort];
}
