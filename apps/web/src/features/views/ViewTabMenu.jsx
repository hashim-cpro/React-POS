import { useState } from "react";
import { useDispatch } from "react-redux";
import { MapPinIcon, PencilSquareIcon, Squares2X2Icon, TrashIcon } from "@heroicons/react/24/outline";
import Menu from "../../components/Menu";
import MenuItem from "../../components/MenuItem";
import MenuNameField from "../../components/MenuNameField";
import MenuSeparator from "../../components/MenuSeparator";
import { changeNavigation } from "../../data/workspace/navigationCommands";
import useToast from "../../hooks/useToast";
import { navigationPinAdded } from "../settings/navigationSlice";

export default function ViewTabMenu({ view, actions, onClose }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const [renaming, setRenaming] = useState(false);

  const run = (action) => () => {
    action();
    onClose();
  };

  return (
    <Menu label={`${view.name} view`} className="w-[240px]">
      {renaming && (
        <MenuNameField
          value={view.name}
          label="View name"
          autoFocus
          onCommit={(name) => {
            actions.renameView(view, name);
            onClose();
          }}
        />
      )}
      <MenuItem icon={PencilSquareIcon} onClick={() => setRenaming(true)}>
        Rename
      </MenuItem>
      <MenuItem icon={Squares2X2Icon} onClick={run(() => actions.duplicateView(view))}>
        Duplicate
      </MenuItem>
      <MenuItem
        icon={MapPinIcon}
        onClick={run(() => {
          dispatch(changeNavigation(navigationPinAdded({ kind: "view", id: view.id })));
          showToast({ message: `Pinned “${view.name}” to the navigation` });
        })}
      >
        Pin to navigation
      </MenuItem>
      <MenuSeparator />
      <MenuItem icon={TrashIcon} tone="danger" disabled={view.builtIn} title={view.builtIn ? "Built-in views can be reset but not deleted" : undefined} onClick={run(() => actions.deleteView(view))}>
        Delete
      </MenuItem>
    </Menu>
  );
}
