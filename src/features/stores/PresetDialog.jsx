import { useState } from "react";
import { useDispatch } from "react-redux";
import TextField from "../../components/TextField";
import ActionDialog from "./ActionDialog";
import CapabilityChecklist from "./CapabilityChecklist";
import { toggled } from "./capabilities";
import { runStoreAction } from "./storeActions";

const keyFromName = (name) => name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 32);

export default function PresetDialog({ preset, onClose }) {
  const dispatch = useDispatch();
  const [name, setName] = useState(preset?.name ?? "");
  const [permissions, setPermissions] = useState(preset?.permissions ?? []);

  const submit = () => dispatch(runStoreAction("savePreset", { key: preset?.key ?? keyFromName(name), name: name.trim(), permissions }));

  return (
    <ActionDialog
      title={preset ? `${preset.name} role` : "New role"}
      description="Members with this role get these permissions."
      size="md"
      submitLabel="Save role"
      onSubmit={submit}
      onClose={onClose}
    >
      <TextField label="Name" autoFocus required maxLength={64} value={name} onChange={(event) => setName(event.target.value)} />
      <CapabilityChecklist selected={permissions} onToggle={(capability) => setPermissions(toggled(permissions, capability))} />
    </ActionDialog>
  );
}
