import { useState } from "react";
import { useSelector } from "react-redux";
import { Outlet } from "react-router-dom";
import AccountPopover from "../features/account/AccountPopover";
import SignUpButton from "../features/auth/SignUpButton";
import { selectUser } from "../features/auth/authSlice";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

export default function AppShell() {
  const user = useSelector(selectUser);
  const [accountOpen, setAccountOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-x-hidden bg-bg-primary relative">
      <Sidebar />
      {user ? <TopBar onToggleAccount={() => setAccountOpen(!accountOpen)} /> : <SignUpButton />}
      {user && accountOpen && <AccountPopover user={user} />}
      <main
        className="flex-1 overflow-x-hidden overflow-y-auto bg-bg-primary p-[75px_24px_85px_24px] sm:p-[70px_24px] absolute top-0 left-0 sm:static w-screen sm:w-auto"
        onClick={() => setAccountOpen(false)}
      >
        <Outlet />
      </main>
    </div>
  );
}
