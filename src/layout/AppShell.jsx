import { useCallback, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Outlet } from "react-router-dom";
import { shortcuts } from "../app/shortcuts";
import CommandPalette from "../features/command/CommandPalette";
import StoreGate from "../features/stores/StoreGate";
import { appearanceChanged, selectAppearance } from "../features/settings/appearanceSlice";
import NavEditorPopover from "../features/settings/NavEditorPopover";
import ShortcutSheet from "../features/settings/ShortcutSheet";
import useKeymapSync from "../features/settings/useKeymapSync";
import useModifierHints from "../hooks/useModifierHints";
import useShortcut from "../hooks/useShortcut";
import BottomBar from "./BottomBar";
import ModuleLauncher from "./ModuleLauncher";
import NavRail from "./NavRail";
import { ShellContext } from "./ShellContext";
import TopBar from "./TopBar";
import { TopBarSlotContext } from "./TopBarSlotContext";
import useNavigationShortcuts from "./useNavigationShortcuts";
import useSyncIssueToasts from "./useSyncIssueToasts";

export default function AppShell() {
  const dispatch = useDispatch();
  const { focusMode } = useSelector(selectAppearance);
  const [slot, setSlot] = useState(null);
  const [layer, setLayer] = useState(null);
  const [launcherAnchor, setLauncherAnchor] = useState(null);
  const moreRef = useRef(null);
  const close = useCallback(() => setLayer(null), []);
  useSyncIssueToasts();

  const shell = useMemo(
    () => ({
      openPalette: () => setLayer("palette"),
      openShortcutSheet: () => setLayer("sheet"),
      openNavEditor: () => setLayer("navigation"),
      openLauncher: () => {
        const more = moreRef.current?.getBoundingClientRect();
        const rail = moreRef.current?.closest("[data-rail]")?.getBoundingClientRect();
        setLauncherAnchor(more && rail ? { right: rail.right, bottom: more.bottom } : null);
        setLayer("launcher");
      },
    }),
    []
  );

  useModifierHints();
  useKeymapSync();
  useNavigationShortcuts(shell.openLauncher);
  useShortcut(shortcuts.commandPalette, shell.openPalette);
  useShortcut(shortcuts.shortcutSheet, shell.openShortcutSheet);
  useShortcut(shortcuts.focusMode, () => dispatch(appearanceChanged({ focusMode: !focusMode })));

  return (
    <ShellContext.Provider value={shell}>
      <TopBarSlotContext.Provider value={slot}>
        <div className="flex h-full overflow-hidden bg-canvas">
          <NavRail
            editing={layer === "navigation"}
            launcherOpen={layer === "launcher"}
            moreRef={moreRef}
            onCustomise={shell.openNavEditor}
            onMore={layer === "launcher" ? close : shell.openLauncher}
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <TopBar slotRef={setSlot} onOpenPalette={shell.openPalette} />
            <main className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-[calc(var(--size-bottombar)+20px+env(safe-area-inset-bottom))] sm:px-4 md:pb-6 lg:px-6 focused:pt-4">
              <div className="mx-auto flex w-full max-w-content-max flex-1 flex-col lg:min-h-0">
                <StoreGate>
                  <Outlet />
                </StoreGate>
              </div>
            </main>
          </div>
          <BottomBar onMore={shell.openLauncher} />
          {layer === "palette" && <CommandPalette onClose={close} />}
          {layer === "sheet" && <ShortcutSheet onClose={close} />}
          {layer === "navigation" && <NavEditorPopover onClose={close} />}
          {layer === "launcher" && <ModuleLauncher anchor={launcherAnchor} onClose={close} />}
        </div>
      </TopBarSlotContext.Provider>
    </ShellContext.Provider>
  );
}
