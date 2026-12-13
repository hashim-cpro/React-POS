import { useDispatch } from "react-redux";
import Button from "../../components/Button";
import Form from "../../components/Form";
import Spinner from "../../components/Spinner";
import TextField from "../../components/TextField";
import TextLink from "../../components/TextLink";
import useForm from "../../hooks/useForm";
import { signInStaff } from "./authSlice";

export default function StaffPinForm({ device, submitting, run, onSignedIn, onReset, footer }) {
  const dispatch = useDispatch();
  const { values, field } = useForm({ username: device.username ?? "", pin: "" });

  const submit = () =>
    run(async () => {
      await dispatch(signInStaff({ username: values.username.trim().toLowerCase(), pin: values.pin })).unwrap();
      onSignedIn();
    });

  return (
    <Form onSubmit={submit} className="flex flex-col gap-4">
      <p className="font-sans text-body-sm text-text-secondary">
        {device.name} · {device.storeName}
      </p>
      <TextField label="Username" autoComplete="username" autoCapitalize="none" autoFocus required {...field("username")} />
      <TextField label="PIN" type="password" inputMode="numeric" pattern="\d{4,6}" maxLength={6} autoComplete="off" required {...field("pin")} />
      <Button type="submit" variant="primary" size="lg" block disabled={submitting}>
        {submitting ? <Spinner /> : "Sign in"}
      </Button>
      <TextLink className="self-start" onClick={onReset}>
        Set up this device for another store
      </TextLink>
      {footer}
    </Form>
  );
}
