import { useState } from "react";
import { Outlet } from "react-router-dom";
import { shortcuts } from "../app/shortcuts";
import CommandPalette from "../features/command/CommandPalette";
import useModal from "../hooks/useModal";
import useModifierHints from "../hooks/useModifierHints";
import useShortcut from "../hooks/useShortcut";
import BottomBar from "./BottomBar";
import NavRail from "./NavRail";
import TopBar from "./TopBar";
import { TopBarSlotContext } from "./TopBarSlotContext";
import useNavigationShortcuts from "./useNavigationShortcuts";

export default function AppShell() {
  const [slot, setSlot] = useState(null);
  const palette = useModal();
  useModifierHints();
  useNavigationShortcuts();
  useShortcut(shortcuts.commandPalette, palette.open);

  return (
    <TopBarSlotContext.Provider value={slot}>
      <div className="flex h-full overflow-hidden bg-canvas">
        <NavRail />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar slotRef={setSlot} onOpenPalette={() => palette.open()} />
          <main className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-[calc(var(--size-bottombar)+20px+env(safe-area-inset-bottom))] sm:px-4 md:pb-6 lg:px-6">
            <div className="mx-auto flex w-full max-w-content-max flex-1 flex-col lg:min-h-0">
              <Outlet />
            </div>
          </main>
        </div>
        <BottomBar />
        {palette.isOpen && <CommandPalette onClose={palette.close} />}
      </div>
    </TopBarSlotContext.Provider>
  );
}
