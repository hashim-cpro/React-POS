import { useState } from "react";
import { useDispatch } from "react-redux";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Form from "../../components/Form";
import FormField from "../../components/FormField";
import Text from "../../components/Text";
import useAsync from "../../hooks/useAsync";
import { verifySignUp } from "./authSlice";

export default function VerificationForm({ registration, onVerified }) {
  const dispatch = useDispatch();
  const [code, setCode] = useState("");

  const verify = useAsync(async () => {
    await dispatch(verifySignUp({ userId: registration.userId, secret: code })).unwrap();
    onVerified();
  });


  return (
    <Form onSubmit={verify.run} className="w-full max-w-sm space-y-4">
      <Text variant="muted" className="text-center">
        Enter the 6-digit code sent to {registration.email}
      </Text>
      {verify.error && <Alert>{verify.error}</Alert>}
      <FormField
        label="Verification code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        required
        className="text-center"
        value={code}
        onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
      />
      <Button type="submit" block loading={verify.loading}>
        Verify
      </Button>
    </Form>
  );
}
