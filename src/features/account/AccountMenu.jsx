import { useCallback, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ArrowRightStartOnRectangleIcon, Cog6ToothIcon, PencilIcon } from "@heroicons/react/24/outline";
import Alert from "../../components/Alert";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Text from "../../components/Text";
import useAsync from "../../hooks/useAsync";
import useClickOutside from "../../hooks/useClickOutside";
import useModal from "../../hooks/useModal";
import { clearSessionState } from "../../store/persistence";
import { signOut } from "../auth/authApi";
import { selectIsSyncing } from "../auth/authSlice";
import { selectProfilePictureUrl } from "./accountSlice";
import ProfileModal from "./ProfileModal";

const endSession = async () => {
  await signOut();
  clearSessionState();
  window.location.reload();
};

export default function AccountMenu({ user }) {
  const pictureUrl = useSelector(selectProfilePictureUrl);
  const syncing = useSelector(selectIsSyncing);
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const profile = useModal();
  const logout = useAsync(endSession);
  const close = useCallback(() => setOpen(false), []);

  useClickOutside(menuRef, close, open);

  return (
    <div ref={menuRef} className="relative">
      <button type="button" aria-label="Account" onClick={() => setOpen(!open)} className="block rounded-full">
        <Avatar src={pictureUrl} />
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-80 space-y-4 rounded-card border border-border bg-surface p-4 shadow-popover">
          <button type="button" onClick={() => profile.open()} className="flex w-full items-center gap-3 text-left">
            <span className="relative">
              <Avatar src={pictureUrl} size="md" />
              <PencilIcon className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-primary p-1 text-on-primary" />
            </span>
            <span className="min-w-0">
              <Text className="truncate text-lg font-medium">{user.name || "User"}</Text>
              <Text variant="muted" className="truncate text-primary">
                {user.email}
              </Text>
              {syncing && <Text variant="caption">Syncing data...</Text>}
            </span>
          </button>
          {logout.error && <Alert>{logout.error}</Alert>}
          <div className="flex gap-2">
            <Button as={Link} to="/settings" variant="secondary" icon={Cog6ToothIcon} className="flex-1 sm:hidden" onClick={close}>
              Settings
            </Button>
            <Button variant="accent" icon={ArrowRightStartOnRectangleIcon} loading={logout.loading} className="flex-1" onClick={() => logout.run()}>
              Logout
            </Button>
          </div>
        </div>
      )}

      {profile.isOpen && <ProfileModal user={user} onClose={profile.close} />}
    </div>
  );
}
