import { useState } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { appConfig } from "../../app/config";
import illustration from "../../assets/illustration.png";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Overlay from "../../components/Overlay";
import useAsync from "../../hooks/useAsync";
import TextLink from "../../components/TextLink";
import CredentialsForm from "./CredentialsForm";
import DeviceRequestForm from "./DeviceRequestForm";
import { forgetDevice, loadDevice } from "./deviceStorage";
import StaffPinForm from "./StaffPinForm";
import VerificationForm from "./VerificationForm";

const TITLES = { signin: "Sign in", signup: "Create your account", verify: "Check your email", staff: "Staff sign in" };

const runTask = (task) => task();

export default function AuthDialog({ onClose }) {
  const [device, setDevice] = useState(loadDevice);
  const [step, setStep] = useState(device ? "staff" : "signin");
  const [registration, setRegistration] = useState(null);
  const { run, loading, error, setError } = useAsync(runTask);

  const changeMode = (mode) => {
    setStep(mode);
    setError("");
  };

  const resetDevice = () => {
    forgetDevice();
    setDevice(null);
  };

  const ownerLink = (
    <TextLink className="self-start" onClick={() => changeMode("signin")}>
      Owner or manager? Sign in with email
    </TextLink>
  );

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
        {step === "verify" && <VerificationForm registration={registration} submitting={loading} run={run} onVerified={onClose} />}
        {step === "staff" &&
          (device ? (
            <StaffPinForm device={device} submitting={loading} run={run} onSignedIn={onClose} onReset={resetDevice} footer={ownerLink} />
          ) : (
            <DeviceRequestForm submitting={loading} run={run} onRequested={setDevice} footer={ownerLink} />
          ))}
        {(step === "signin" || step === "signup") && (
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
