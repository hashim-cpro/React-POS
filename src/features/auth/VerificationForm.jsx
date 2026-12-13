import { useState } from "react";
import { useDispatch } from "react-redux";
import OtpInput from "react-otp-input";
import Button from "../../components/Button";
import Form from "../../components/Form";
import Spinner from "../../components/Spinner";
import { verifySignUp } from "./authSlice";

const CODE_LENGTH = 6;

export default function VerificationForm({ registration, submitting, run, onVerified }) {
  const dispatch = useDispatch();
  const [otp, setOtp] = useState("");

  const verify = () =>
    run(async () => {
      await dispatch(verifySignUp({ tokenId: registration.tokenId, secret: otp })).unwrap();
      onVerified();
    });

  return (
    <Form onSubmit={verify} className="flex flex-col gap-4">
      <p className="font-sans text-body-sm text-text-secondary">Type the {CODE_LENGTH}-digit code we sent to {registration.email}.</p>
      <OtpInput
        value={otp}
        onChange={setOtp}
        numInputs={CODE_LENGTH}
        shouldAutoFocus
        containerStyle="gap-2"
        skipDefaultStyles
        inputStyle="h-control-lg w-11 rounded-md border border-transparent bg-field text-center font-sans text-title-2 text-text focus:border-accent focus:bg-surface focus-visible:outline-none"
        renderInput={(props) => <input {...props} />}
      />
      <Button type="submit" variant="primary" size="lg" block disabled={submitting || otp.length < CODE_LENGTH}>
        {submitting ? <Spinner /> : "Verify email"}
      </Button>
    </Form>
  );
}
