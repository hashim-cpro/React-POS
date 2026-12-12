import { useNavigate } from "react-router-dom";
import { navigation } from "../app/navigation";
import { shortcuts } from "../app/shortcuts";
import useShortcut from "../hooks/useShortcut";

const NAVIGATION_COMBOS = navigation.map((item) => item.shortcut);

export default function useNavigationShortcuts() {
  const navigate = useNavigate();
  useShortcut(NAVIGATION_COMBOS, (_, combo) => navigate(navigation.find((item) => item.shortcut === combo).path));
  useShortcut(shortcuts.newSale, () => navigate("/sales"));
}
