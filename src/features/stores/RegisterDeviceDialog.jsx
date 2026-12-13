import { useState } from "react";
import { useDispatch } from "react-redux";
import TextField from "../../components/TextField";
import { saveDevice } from "../auth/deviceStorage";
import ActionDialog from "./ActionDialog";
import { runStoreAction } from "./storeActions";

export default function RegisterDeviceDialog({ onClose }) {
  const dispatch = useDispatch();
  const [name, setName] = useState("");

  const submit = async () => {
    const device = await dispatch(runStoreAction("registerDevice", { name: name.trim() }));
    saveDevice({ ...device, name: name.trim() });
  };

  return (
    <ActionDialog title="Register this device" description="Staff can then sign in here with their username and PIN." submitLabel="Register" onSubmit={submit} onClose={onClose}>
      <TextField label="Device name" placeholder="Front till" autoFocus required maxLength={64} value={name} onChange={(event) => setName(event.target.value)} />
    </ActionDialog>
  );
}
