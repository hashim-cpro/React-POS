import { useState } from "react";
import FloatingPanel from "../../components/FloatingPanel";
import AuthModal from "./AuthModal";

export default function SignUpButton() {
  const [open, setOpen] = useState(false);

  return (
    <FloatingPanel>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-24 flex items-center justify-center bg-accent-primary text-on-accent font-poppins font-semibold text-sm rounded-[30px] hover:bg-accent-primary-hover transition-colors fixed sm:top-3 top-[10px] right-6 px-4 py-2"
      >
        Sign Up!
      </button>
      {open && <AuthModal onClose={() => setOpen(false)} />}
    </FloatingPanel>
  );
}
