import { useMemo } from "react";
import { useSelector } from "react-redux";
import { navigation } from "../../app/navigation";
import { shortcutGroups } from "../../app/shortcuts";
import { selectMoreShortcut, selectRailEntries } from "./navigationSlice";

const inferredPages = (group) =>
  group.pages ?? navigation.filter((page) => group.title.toLowerCase().includes(page.label.toLowerCase())).map((page) => page.id);

const navigationRows = (railCount, moreShortcut) => [
  { combo: `Alt 1–${railCount}`, label: "Go to page", description: "Follows your navigation order" },
  ...(moreShortcut ? [{ combo: moreShortcut, label: "More", description: "Every other page and saved view" }] : []),
];

export default function useShortcutGroups() {
  const railCount = useSelector(selectRailEntries).length;
  const moreShortcut = useSelector(selectMoreShortcut);
  return useMemo(
    () =>
      shortcutGroups.map((group, index) => {
        const pages = inferredPages(group);
        const items = index === 0 ? [...group.items, ...navigationRows(railCount, moreShortcut)] : group.items;
        return { ...group, pages, global: pages.length === 0, items };
      }),
    [railCount, moreShortcut]
  );
}
