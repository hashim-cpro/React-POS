import { useState } from "react";
import { appConfig } from "../../app/config";
import illustration from "../../assets/illustration.png";
import useAsync from "../../hooks/useAsync";
import CredentialsForm from "./CredentialsForm";
import VerificationForm from "./VerificationForm";

const TITLES = { signin: "Login", signup: "Sign Up", verify: "Verify Email" };

const runTask = (task) => task();

export default function AuthModal({ onClose }) {
  const [step, setStep] = useState("signup");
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
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="fixed inset-0 bg-bg-secondary/50 backdrop-blur-sm" />
        <div className="relative bg-bg-secondary p-0 lg:max-w-[70%] max-w-full w-full h-[80vh] rounded-xl shadow-lg flex lg:flex-row flex-col items-center justify-center overflow-hidden">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center rounded-full text-text-primary bg-bg-secondary"
          >
            <span className="sr-only">Close</span>
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="flex flex-col gap-4 items-center justify-center lg:w-3/5 w-full">
            <h2 className="text-center text-text-primary text-5xl font-bold font-['Poppins']">{TITLES[step]}</h2>
            {error && <div className="m-4 p-3 bg-error/10 text-error rounded-[6px] w-9/12">{error}</div>}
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
          <div className="lg:flex hidden flex-col items-center justify-center w-2/5 bg-accent-primary h-full">
            <img src={illustration} alt="illustration" className="w-auto h-3/5" />
            <div className="text-center text-on-accent text-base font-bold font-poppins">{appConfig.tagline}</div>
            <div className="pl-1 pr-1 mt-2 text-center text-on-accent text-xs font-poppins leading-[15px]">{appConfig.pitch}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
