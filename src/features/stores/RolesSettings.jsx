import { useState } from "react";
import { useSelector } from "react-redux";
import { PlusIcon } from "@heroicons/react/24/outline";
import Button from "../../components/Button";
import SettingRow from "../settings/SettingRow";
import SettingsSection from "../settings/SettingsSection";
import { OWNER_PRESET } from "./capabilities";
import PresetDialog from "./PresetDialog";
import { selectMembers, selectPresets } from "./storesSlice";

export default function RolesSettings() {
  const presets = useSelector(selectPresets);
  const members = useSelector(selectMembers);
  const [editing, setEditing] = useState(null);
  const countFor = (preset) => members.filter((member) => member.preset === preset.key).length;

  return (
    <SettingsSection
      id="roles"
      title="Roles"
      description="Each role is a set of permissions you give to members."
      aside={
        <Button size="sm" icon={PlusIcon} onClick={() => setEditing({})}>
          New role
        </Button>
      }
    >
      {presets.map((preset) => (
        <SettingRow key={preset.$id} title={preset.name} description={`${preset.permissions.length} permissions · ${countFor(preset)} members`}>
          {preset.key !== OWNER_PRESET && (
            <Button size="sm" onClick={() => setEditing({ preset })}>
              Edit
            </Button>
          )}
        </SettingRow>
      ))}
      {editing && <PresetDialog preset={editing.preset} onClose={() => setEditing(null)} />}
    </SettingsSection>
  );
}
