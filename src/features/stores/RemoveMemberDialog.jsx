import { useDispatch } from "react-redux";
import ActionDialog from "./ActionDialog";
import { runStoreAction } from "./storeActions";

export default function RemoveMemberDialog({ member, onClose }) {
  const dispatch = useDispatch();
  const staff = member.kind === "staff";
  return (
    <ActionDialog
      title={`Remove ${member.name}?`}
      submitLabel="Remove"
      onSubmit={() => dispatch(runStoreAction("removeMember", { memberId: member.$id }))}
      onClose={onClose}
    >
      <p className="font-sans text-body-sm">
        {staff ? "Their staff login is deleted and can't be brought back. Their past sales stay." : "They lose access to this store. You can invite them again later."}
      </p>
    </ActionDialog>
  );
}
