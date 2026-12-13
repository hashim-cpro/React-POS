import { useDispatch, useSelector } from "react-redux";
import Select from "../../components/Select";
import TextField from "../../components/TextField";
import useForm from "../../hooks/useForm";
import useToast from "../../hooks/useToast";
import ActionDialog from "./ActionDialog";
import { presetOptions } from "./capabilities";
import { runStoreAction } from "./storeActions";
import { selectPresets } from "./storesSlice";

export default function InviteMemberDialog({ onClose }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const options = presetOptions(useSelector(selectPresets));
  const { values, field } = useForm({ email: "", name: "", preset: "manager" });

  const submit = async () => {
    await dispatch(runStoreAction("inviteMember", { ...values, email: values.email.trim(), name: values.name.trim() }));
    showToast({ message: `Invited ${values.email.trim()}` });
  };

  return (
    <ActionDialog title="Invite by email" description="They get an email to join this store with their own account." submitLabel="Send invite" onSubmit={submit} onClose={onClose}>
      <TextField label="Email" type="email" autoFocus required {...field("email")} />
      <TextField label="Name" maxLength={128} {...field("name")} />
      <TextField label="Role" as={Select} options={options} {...field("preset")} />
    </ActionDialog>
  );
}
