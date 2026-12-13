import { useDispatch, useSelector } from "react-redux";
import Select from "../../components/Select";
import TextField from "../../components/TextField";
import useForm from "../../hooks/useForm";
import useToast from "../../hooks/useToast";
import ActionDialog from "./ActionDialog";
import { presetOptions } from "./capabilities";
import { runStoreAction } from "./storeActions";
import { selectPresets } from "./storesSlice";

export default function AddStaffDialog({ onClose }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const options = presetOptions(useSelector(selectPresets));
  const { values, field } = useForm({ name: "", username: "", pin: "", preset: "sales" });

  const submit = async () => {
    await dispatch(runStoreAction("addStaff", { ...values, name: values.name.trim(), username: values.username.trim().toLowerCase() }));
    showToast({ message: `Added ${values.name.trim()}. They sign in on a store device with their username and PIN.` });
  };

  return (
    <ActionDialog title="Add staff" description="Staff sign in on approved store devices with a username and PIN." submitLabel="Add staff" onSubmit={submit} onClose={onClose}>
      <TextField label="Name" autoFocus required maxLength={128} {...field("name")} />
      <TextField label="Username" autoCapitalize="none" required pattern="[a-z0-9][a-z0-9._\-]{1,31}" hint="Lowercase letters, numbers, dots or dashes" {...field("username")} />
      <div className="grid grid-cols-2 gap-3">
        <TextField label="PIN" type="password" inputMode="numeric" pattern="\d{4,6}" maxLength={6} autoComplete="new-password" hint="4 to 6 digits" required {...field("pin")} />
        <TextField label="Role" as={Select} options={options} {...field("preset")} />
      </div>
    </ActionDialog>
  );
}
