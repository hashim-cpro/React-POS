import Button from "../../components/Button";
import Form from "../../components/Form";
import Spinner from "../../components/Spinner";
import TextField from "../../components/TextField";
import useForm from "../../hooks/useForm";
import { requestDeviceApproval } from "./authApi";

export default function DeviceRequestForm({ submitting, run, onRequested, footer }) {
  const { values, field } = useForm({ storeCode: "", name: "", username: "" });

  const submit = () =>
    run(async () => {
      const username = values.username.trim().toLowerCase();
      const device = await requestDeviceApproval({ storeCode: values.storeCode.trim().toUpperCase(), name: values.name.trim(), username });
      onRequested({ ...device, name: values.name.trim(), username });
    });

  return (
    <Form onSubmit={submit} className="flex flex-col gap-4">
      <p className="font-sans text-body-sm text-text-secondary">Staff sign in on approved store devices. Ask your manager for the store code, then they approve this device.</p>
      <TextField label="Store code" autoCapitalize="characters" autoFocus required maxLength={12} {...field("storeCode")} />
      <TextField label="Device name" placeholder="Front till" required maxLength={64} {...field("name")} />
      <TextField label="Your username" autoCapitalize="none" required {...field("username")} />
      <Button type="submit" variant="primary" size="lg" block disabled={submitting}>
        {submitting ? <Spinner /> : "Request approval"}
      </Button>
      {footer}
    </Form>
  );
}
