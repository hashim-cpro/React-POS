import { useState } from "react";
import { useDispatch } from "react-redux";
import OtpInput from "react-otp-input";
import Form from "../../components/Form";
import { themeColor } from "../../theme/tokens";
import { verifySignUp } from "./authSlice";
import PillButton from "./PillButton";

const OTP_STYLE = {
  background: themeColor("input-bg"),
  color: themeColor("text-primary"),
  borderRadius: "10px",
  height: "40px",
  width: "40px",
  margin: "0 5px",
  fontSize: "20px",
  textAlign: "center",
  borderColor: themeColor("accent-primary"),
  outlineColor: themeColor("accent-primary"),
};

export default function VerificationForm({ registration, submitting, run, onVerified }) {
  const dispatch = useDispatch();
  const [otp, setOtp] = useState("");

  const verify = () =>
    run(async () => {
      await dispatch(verifySignUp({ userId: registration.userId, secret: otp })).unwrap();
      onVerified();
    });

  return (
    <Form onSubmit={verify} className="space-y-4 w-full">
      <div className="flex items-center justify-center flex-col">
        <span>
          <label className="block text-text-secondary text-xs font-bold font-poppins pl-4">Enter OTP</label>
          <OtpInput
            value={otp}
            onChange={setOtp}
            numInputs={6}
            inputStyle={OTP_STYLE}
            renderSeparator={<span>-</span>}
            renderInput={(props) => <input {...props} />}
          />
        </span>
      </div>
      <div className="flex items-center justify-center w-full">
        <PillButton loading={submitting}>Verify OTP</PillButton>
      </div>
    </Form>
  );
}
