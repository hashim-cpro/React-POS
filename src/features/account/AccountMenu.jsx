import { useCallback, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { BellIcon } from "@heroicons/react/24/outline";
import Avatar from "../../components/Avatar";
import useClickOutside from "../../hooks/useClickOutside";
import useToast from "../../hooks/useToast";
import { selectUser } from "../auth/authSlice";
import SignInButton from "../auth/SignInButton";
import AccountPopover from "./AccountPopover";
import { selectProfilePictureUrl } from "./accountSlice";

export default function AccountMenu() {
  const user = useSelector(selectUser);
  const pictureUrl = useSelector(selectProfilePictureUrl);
  const showToast = useToast();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(containerRef, close, open);

  if (!user) return <SignInButton />;

  return (
    <div ref={containerRef} className="relative">
      <div className="flex h-[46px] items-center gap-1.5 rounded-rail px-2 py-1 md:bg-surface md:shadow-rail md:contrast:border">
        <button
          type="button"
          aria-label="Notifications"
          onClick={() => showToast({ message: "No new notifications" })}
          className="relative hidden h-[35px] w-[35px] items-center justify-center rounded-full text-icon hover:bg-accent-ghost md:flex"
        >
          <BellIcon className="h-5 w-5" aria-hidden="true" />
          <span className="absolute right-2 top-[5px] h-2.5 w-2.5 rounded-full bg-coral" aria-hidden="true" />
        </button>
        <span className="hidden h-[22px] w-px bg-rail-divider md:block" aria-hidden="true" />
        <button type="button" aria-label="Account" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-full">
          <Avatar url={pictureUrl} name={user.name} />
        </button>
      </div>
      {open && <AccountPopover user={user} onClose={close} />}
    </div>
  );
}
