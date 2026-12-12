import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

export default function AppShell() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <TopBar />
      <main className="flex-1 overflow-y-auto px-4 pb-24 pt-16 sm:px-6 sm:py-[70px]">
        <Outlet />
      </main>
    </div>
  );
}
