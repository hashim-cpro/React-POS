import { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import editIcon from "../../assets/edit.svg";
import triangle from "../../assets/triangle.svg";
import FloatingPanel from "../../components/FloatingPanel";
import Spinner from "../../components/Spinner";
import useAsync from "../../hooks/useAsync";
import { clearSessionState } from "../../store/persistence";
import { signOut } from "../auth/authApi";
import { selectIsSyncing } from "../auth/authSlice";
import { selectProfilePictureUrl } from "./accountSlice";
import ProfileModal from "./ProfileModal";
import ProfilePicture from "./ProfilePicture";

const endSession = async () => {
  await signOut();
  clearSessionState();
  window.location.reload();
};

export default function AccountPopover({ user }) {
  const profilePictureUrl = useSelector(selectProfilePictureUrl);
  const syncing = useSelector(selectIsSyncing);
  const [profileOpen, setProfileOpen] = useState(false);
  const logout = useAsync(endSession);

  return (
    <FloatingPanel>
      <div className="p-3 w-[332px] bg-bg-secondary sm:rounded-[10px] rounded-[6px] relative">
        <img src={triangle} alt="▲" className="absolute top-[-8px] right-[21px]" />
        <div className="flex items-center relative mb-3" onClick={() => setProfileOpen(true)} role="button" tabIndex={0}>
          <ProfilePicture url={profilePictureUrl} />
          <span className="h-[18px] w-[18px] rounded-full bg-accent-primary flex align-middle justify-center absolute top-[50px] left-[53px] z-10">
            <img src={editIcon} alt="edit" className="w-[10px]" />
          </span>
          <div className="ml-3 overflow-hidden">
            <p className="text-[20px] font-poppins font-[500] text-text-primary truncate m-0">{user.name || "User"}</p>
            <p className="text-[13px] font-[400] text-accent-primary truncate m-[-7px_0_0_0]">{user.email}</p>
            {syncing && <p className="text-xs text-info">Syncing data...</p>}
          </div>
        </div>
        <div className="flex justify-evenly">
          <Link
            to="/settings"
            className="sm:hidden w-2/5 px-4 py-2 flex items-center justify-center bg-bg-secondary text-text-primary border border-text-primary focus:bg-text-primary focus:text-on-accent rounded-lg transition-colors"
          >
            Settings
          </Link>
          <button
            type="button"
            onClick={() => logout.run()}
            disabled={logout.loading}
            className="w-2/5 sm:w-full flex items-center justify-center bg-accent-secondary text-on-accent rounded-lg hover:bg-accent-secondary-hover transition-colors px-4 py-2"
          >
            {logout.loading ? <Spinner /> : "Logout"}
          </button>
        </div>
      </div>
      {profileOpen && <ProfileModal user={user} onClose={() => setProfileOpen(false)} />}
    </FloatingPanel>
  );
}
