import { useState } from "react";
import { useSelector } from "react-redux";
import { ArrowRightStartOnRectangleIcon, Cog6ToothIcon, PencilSquareIcon } from "@heroicons/react/24/outline";
import { Link } from "react-router-dom";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import Popover from "../../components/Popover";
import Spinner from "../../components/Spinner";
import TextLink from "../../components/TextLink";
import useAsync from "../../hooks/useAsync";
import { splashClose } from "../../app/splash";
import { signOut, syncEngine } from "../../../engine";
import { selectIsSyncing } from "../auth/authSlice";
import { selectProfilePictureUrl } from "./accountSlice";
import ProfileDialog from "./ProfileDialog";

const UNSAVED_MESSAGE = "Some changes aren't saved yet. Connect to the internet and try again, or log out again to discard them.";

const endSession = async (discardUnsaved) => {
  const saved = await syncEngine.flushNow();
  if (!saved && !discardUnsaved) throw new Error(UNSAVED_MESSAGE);
  await signOut();
  syncEngine.clearLocalData();
  sessionStorage.removeItem("ou-splash-seen");
  await splashClose();
  window.location.reload();
};

export default function AccountPopover({ user, onClose }) {
  const pictureUrl = useSelector(selectProfilePictureUrl);
  const syncing = useSelector(selectIsSyncing);
  const [profileOpen, setProfileOpen] = useState(false);
  const logout = useAsync(endSession);

  return (
    <Popover className="w-[min(320px,calc(100vw-24px))] p-3">
      <div className="flex items-center gap-3">
        <Avatar url={pictureUrl} name={user.name} size="md" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-sans text-title-3 text-text">{user.name || "Your account"}</p>
          <p className="truncate font-sans text-caption text-text-muted">{user.email}</p>
          {syncing && <p className="font-sans text-caption text-info-text">Loading your data…</p>}
        </div>
        <Button variant="ghost" size="sm" icon={PencilSquareIcon} aria-label="Edit profile" onClick={() => setProfileOpen(true)} />
      </div>
      <div className="mt-3 flex gap-2 border-t pt-3">
        <Button as={Link} to="/settings" onClick={onClose} icon={Cog6ToothIcon} size="sm" className="flex-1 md:hidden">
          Settings
        </Button>
        <Button icon={ArrowRightStartOnRectangleIcon} size="sm" block className="flex-1" onClick={() => logout.run(Boolean(logout.error))} disabled={logout.loading}>
          {logout.loading ? <Spinner /> : "Log out"}
        </Button>
      </div>
      <TextLink to="/settings/reports#report-problem" onClick={onClose} className="mt-3 inline-block">
        Report a problem
      </TextLink>
      {logout.error && <p className="mt-2 font-sans text-caption text-danger-text">{logout.error}</p>}
      {profileOpen && <ProfileDialog user={user} onClose={() => setProfileOpen(false)} />}
    </Popover>
  );
}
