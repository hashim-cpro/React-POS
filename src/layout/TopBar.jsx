import { useLocation } from "react-router-dom";
import { findNavigationItem } from "../app/navigation";
import AccountMenu from "../features/account/AccountMenu";
import PaletteTrigger from "./PaletteTrigger";
import SyncStatus from "./SyncStatus";

export default function TopBar({ slotRef, onOpenPalette }) {
  const { pathname } = useLocation();
  const title = findNavigationItem(pathname)?.label;

  return (
    <header className="flex h-topbar shrink-0 items-center gap-2 px-3 sm:px-4 @md:gap-3 @lg:gap-4 lg:px-6 focused:hidden">
      <h1 className="shrink-0 whitespace-nowrap font-sans text-title-2 text-text @max-md:min-w-0 @max-md:shrink @max-md:truncate @lg:text-title-1">{title}</h1>
      <div ref={slotRef} className="flex min-w-0 shrink-0 items-center gap-2" />
      <div className="flex-1" />
      <SyncStatus />
      <PaletteTrigger onOpen={onOpenPalette} />
      <AccountMenu />
    </header>
  );
}
