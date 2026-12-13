import { useState } from "react";
import { useSelector } from "react-redux";
import { PlusIcon } from "@heroicons/react/24/outline";
import Button from "../../components/Button";
import SettingsSection from "../settings/SettingsSection";
import AddStaffDialog from "./AddStaffDialog";
import InviteMemberDialog from "./InviteMemberDialog";
import MemberAccessDialog from "./MemberAccessDialog";
import MemberRow from "./MemberRow";
import RemoveMemberDialog from "./RemoveMemberDialog";
import { selectMembers } from "./storesSlice";

export default function MembersSettings() {
  const members = useSelector(selectMembers);
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);

  return (
    <SettingsSection
      id="members"
      title="Members"
      description="Who works in this store and what they can do."
      aside={
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => setDialog({ kind: "invite" })}>
            Invite by email
          </Button>
          <Button size="sm" variant="primary" icon={PlusIcon} onClick={() => setDialog({ kind: "staff" })}>
            Add staff
          </Button>
        </div>
      }
    >
      {members.map((member) => (
        <MemberRow key={member.$id} member={member} onAccess={(target) => setDialog({ kind: "access", member: target })} onRemove={(target) => setDialog({ kind: "remove", member: target })} />
      ))}
      {dialog?.kind === "staff" && <AddStaffDialog onClose={close} />}
      {dialog?.kind === "invite" && <InviteMemberDialog onClose={close} />}
      {dialog?.kind === "access" && <MemberAccessDialog member={dialog.member} onClose={close} />}
      {dialog?.kind === "remove" && <RemoveMemberDialog member={dialog.member} onClose={close} />}
    </SettingsSection>
  );
}
