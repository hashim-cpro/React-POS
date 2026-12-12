import { useSelector } from "react-redux";
import { BellIcon } from "@heroicons/react/24/outline";
import Button from "../components/Button";
import IconButton from "../components/IconButton";
import AccountMenu from "../features/account/AccountMenu";
import AuthModal from "../features/auth/AuthModal";
import { selectUser } from "../features/auth/authSlice";
import useModal from "../hooks/useModal";

export default function TopBar() {
  const user = useSelector(selectUser);
  const auth = useModal();

  return (
    <div className="fixed right-2 top-2 z-30 flex items-center gap-2 rounded-card p-1 sm:right-6 sm:top-3 sm:bg-surface sm:shadow">
      {user ? (
        <>
          <IconButton icon={BellIcon} label="Notifications (coming soon)" />
          <AccountMenu user={user} />
        </>
      ) : (
        <Button size="sm" className="rounded-full" onClick={() => auth.open()}>
          Sign Up!
        </Button>
      )}
      {auth.isOpen && <AuthModal onClose={auth.close} />}
    </div>
  );
}
