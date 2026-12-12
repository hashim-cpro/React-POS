import { useState } from "react";
import illustration from "../../assets/illustration.png";
import { appConfig } from "../../app/config";
import Modal from "../../components/Modal";
import Text from "../../components/Text";
import CredentialsForm from "./CredentialsForm";
import VerificationForm from "./VerificationForm";

const TITLES = { signin: "Login", signup: "Sign Up", verify: "Verify Email" };

export default function AuthModal({ onClose }) {
  const [step, setStep] = useState("signup");
  const [registration, setRegistration] = useState(null);

  const handleRegistered = (pending) => {
    setRegistration(pending);
    setStep("verify");
  };

  return (
    <Modal size="xl" flush onClose={onClose}>
      <div className="flex min-h-[70vh]">
        <div className="flex flex-1 flex-col items-center justify-center gap-6 p-8">
          <Text as="h2" variant="display">
            {TITLES[step]}
          </Text>
          {step === "verify" ? (
            <VerificationForm registration={registration} onVerified={onClose} />
          ) : (
            <CredentialsForm mode={step} onModeChange={setStep} onSignedIn={onClose} onRegistered={handleRegistered} />
          )}
        </div>
        <aside className="hidden w-2/5 flex-col items-center justify-center gap-2 bg-primary p-8 text-center text-on-primary lg:flex">
          <img src={illustration} alt="" className="h-auto max-h-[50vh] w-auto" />
          <Text className="font-bold">{appConfig.tagline}</Text>
          <Text className="text-xs">{appConfig.pitch}</Text>
        </aside>
      </div>
    </Modal>
  );
}
