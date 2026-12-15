import { useLocation, useNavigate } from "react-router-dom";
import Dialog from "../../components/Dialog";
import TextButton from "../../components/TextButton";
import { findNavigationItem } from "../../app/navigation";
import ShortcutSheetRow from "./ShortcutSheetRow";
import useShortcutGroups from "./useShortcutGroups";

const uniqueRows = (groups) => {
  const seen = new Set();
  return groups
    .flatMap((group) => group.items)
    .filter((item) => {
      const id = `${item.combo}|${item.label}`;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    });
};

export default function ShortcutSheet({ onClose }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const groups = useShortcutGroups();
  const page = findNavigationItem(pathname);
  const pageGroups = groups.filter((group) => page && group.pages.includes(page.id));
  const rows = uniqueRows([...pageGroups, ...groups.filter((group) => group.global)]);

  const customise = () => {
    onClose();
    navigate("/settings/keyboard");
  };

  return (
    <Dialog
      title={page ? `Keyboard shortcuts · ${page.label}` : "Keyboard shortcuts"}
      size="lg"
      onClose={onClose}
      headerAction={<TextButton onClick={customise}>Customise in Settings</TextButton>}
    >
      <div className="grid grid-cols-1 gap-x-8 gap-y-1.5 md:grid-cols-2">
        {rows.map((item) => (
          <ShortcutSheetRow key={`${item.combo}|${item.label}`} item={item} />
        ))}
      </div>
    </Dialog>
  );
}
