import { useState } from "react";
import Button from "../../components/Button";
import AuthDialog from "./AuthDialog";

export default function SignInButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        Sign in
      </Button>
      {open && <AuthDialog onClose={() => setOpen(false)} />}
    </>
  );
}
