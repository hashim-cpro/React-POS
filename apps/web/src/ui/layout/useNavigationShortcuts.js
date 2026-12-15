import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { shortcuts } from "../app/shortcuts";
import { selectMoreShortcut, selectRailEntries, TILL_PATH } from "../features/settings/navigationSlice";
import useShortcut from "../hooks/useShortcut";

const PAGE_COMBOS = Array.from({ length: 9 }, (_, index) => `Alt ${index + 1}`);

export default function useNavigationShortcuts(onMore) {
  const navigate = useNavigate();
  const entries = useSelector(selectRailEntries);
  const moreShortcut = useSelector(selectMoreShortcut);

  useShortcut(PAGE_COMBOS, (_, combo) => {
    if (combo === moreShortcut) return onMore();
    const entry = entries.find((candidate) => candidate.shortcut === combo);
    if (entry) navigate(entry.to);
  });
  useShortcut(shortcuts.newSale, () => navigate(TILL_PATH));
}
