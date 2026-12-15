import Sheet from "../../components/Sheet";
import useMediaQuery from "../../hooks/useMediaQuery";
import NavEditor from "./NavEditor";
import NavEditorSidePanel from "./NavEditorSidePanel";

export default function NavEditorPopover({ onClose }) {
  const beside = useMediaQuery("(min-width: 600px)");
  if (beside) return <NavEditorSidePanel onClose={onClose} />;
  return (
    <Sheet label="Customise navigation" onClose={onClose}>
      <NavEditor />
    </Sheet>
  );
}
