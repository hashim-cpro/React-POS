import { useState } from "react";
import { useSelector } from "react-redux";
import Button from "../../components/Button";
import AuthDialog from "./AuthDialog";
import { selectSessionChecked } from "./authSlice";
import { loadDevice } from "./deviceStorage";

export default function SignInButton() {
  const checked = useSelector(selectSessionChecked);
  const [storeDevice] = useState(() => Boolean(loadDevice()));
  const [choice, setChoice] = useState(null);
  const open = choice ?? (checked && storeDevice);

  return (
    <>
      <Button variant="primary" onClick={() => setChoice(true)}>
        Sign in
      </Button>
      {open && <AuthDialog onClose={() => setChoice(false)} />}
    </>
  );
}
