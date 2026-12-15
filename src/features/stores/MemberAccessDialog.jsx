import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ActionDialog from "./ActionDialog";
import CapabilityChecklist from "./CapabilityChecklist";
import { memberCapabilities, toggled } from "./capabilities";
import { runStoreAction } from "./storeActions";
import { selectPresets } from "./storesSlice";

export default function MemberAccessDialog({ member, onClose }) {
  const dispatch = useDispatch();
  const presets = useSelector(selectPresets);
  const presetPermissions = presets.find((preset) => preset.key === member.preset)?.permissions ?? [];
  const [grants, setGrants] = useState(member.grants ?? []);
  const [revokes, setRevokes] = useState(member.revokes ?? []);
  const selected = memberCapabilities({ ...member, grants, revokes }, presets);

  const toggle = (capability) => {
    if (presetPermissions.includes(capability)) setRevokes(toggled(revokes, capability));
    else setGrants(toggled(grants, capability));
  };

  return (
    <ActionDialog
      title={`${member.name}'s access`}
      description="Start from their role, then add or take away single permissions."
      size="md"
      submitLabel="Save access"
      onSubmit={() => dispatch(runStoreAction("updateMember", { memberId: member.$id, grants, revokes }))}
      onClose={onClose}
    >
      <CapabilityChecklist selected={selected} onToggle={toggle} />
    </ActionDialog>
  );
}
