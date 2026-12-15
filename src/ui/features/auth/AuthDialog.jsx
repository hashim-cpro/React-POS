import { useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { appConfig } from "../../../lib/appConfig";
import illustration from "../../../assets/illustration.png";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Overlay from "../../components/Overlay";
import useAsync from "../../hooks/useAsync";
import CredentialsForm from "./CredentialsForm";
import VerificationForm from "./VerificationForm";

const TITLES = { signin: "Sign in", signup: "Create your account", verify: "Check your email" };

const runTask = (task) => task();

export default function AuthDialog({ onClose }) {
  const [step, setStep] = useState("signin");
  const [registration, setRegistration] = useState(null);
  const { run, loading, error, setError } = useAsync(runTask);

  const changeMode = (mode) => {
    setStep(mode);
    setError("");
  };

  const handleRegistered = (pending) => {
    setRegistration(pending);
    setStep("verify");
  };

  return (
    <Overlay
      label={TITLES[step]}
      onClose={onClose}
      className="items-end justify-center md:items-center md:p-6"
      panelClassName="relative flex max-h-[92dvh] w-full overflow-hidden rounded-t-xl bg-surface-raised shadow-dialog contrast:border-2 contrast:border-border md:max-w-[880px] md:rounded-xl"
    >
      <Button variant="ghost" size="sm" icon={XMarkIcon} aria-label="Close" onClick={onClose} className="absolute right-3 top-3" />
      <div className="flex w-full flex-col justify-center gap-5 overflow-y-auto px-6 py-10 md:px-12 lg:w-3/5">
        <h2 className="font-sans text-display text-text">{TITLES[step]}</h2>
        {error && <Alert>{error}</Alert>}
        {step === "verify" ? (
          <VerificationForm registration={registration} submitting={loading} run={run} onVerified={onClose} />
        ) : (
          <CredentialsForm
            mode={step}
            submitting={loading}
            run={run}
            onModeChange={changeMode}
            onSignedIn={onClose}
            onRegistered={handleRegistered}
          />
        )}
      </div>
      <div className="hidden w-2/5 flex-col items-center justify-center gap-2 bg-accent p-6 text-center text-on-accent lg:flex">
        <img src={illustration} alt="" className="max-h-72 w-auto" />
        <p className="font-sans text-title-3">{appConfig.tagline}</p>
        <p className="font-sans text-caption">{appConfig.pitch}</p>
      </div>
    </Overlay>
  );
}
