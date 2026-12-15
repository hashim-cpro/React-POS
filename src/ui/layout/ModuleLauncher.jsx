import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { shortcuts } from "../app/shortcuts";
import KeyCombo from "../components/KeyCombo";
import Overlay from "../components/Overlay";
import SearchField from "../components/SearchField";
import { selectLauncherEntries, selectMoreShortcut, selectRailEntries } from "../features/settings/navigationSlice";
import useNavigationChanges from "../features/settings/useNavigationChanges";
import useListCursor from "../hooks/useListCursor";
import { useShortcutMatcher } from "../hooks/useShortcut";
import searchRecords from "../../lib/search";
import LauncherTile from "./LauncherTile";

const COLUMNS = 3;
const SEARCH_FIELDS = ["label", "sub"];
const PIN_KEY = "p";

const anchorStyle = (anchor) =>
  anchor && window.innerWidth >= 600 ? { left: anchor.right + 16, bottom: Math.max(window.innerHeight - anchor.bottom, 16) } : undefined;

const detailFor = (entry) => (entry.hidden ? `Hidden · ${entry.sub}` : entry.sub);

export default function ModuleLauncher({ anchor, onClose }) {
  const navigate = useNavigate();
  const pinned = useSelector(selectRailEntries);
  const others = useSelector(selectLauncherEntries);
  const moreShortcut = useSelector(selectMoreShortcut);
  const changes = useNavigationChanges();
  const matches = useShortcutMatcher();
  const [query, setQuery] = useState("");
  const shownPinned = searchRecords(pinned, query, SEARCH_FIELDS);
  const shownOthers = searchRecords(others, query, SEARCH_FIELDS);
  const all = [...shownPinned, ...shownOthers];
  const { cursor, setCursor, move } = useListCursor(all.length, COLUMNS);

  const open = (entry) => {
    onClose();
    navigate(entry.to);
  };

  const togglePin = (entry) => {
    if (entry.fixed) return;
    if (entry.hidden === undefined) changes.pin(entry);
    else changes.toggle(entry);
  };

  const handleKeyDown = (event) => {
    if (move(event)) return;
    if (matches(event, shortcuts.submit) && all[cursor]) {
      event.preventDefault();
      open(all[cursor]);
    } else if (!query && event.key.toLowerCase() === PIN_KEY && all[cursor]) {
      event.preventDefault();
      togglePin(all[cursor]);
    }
  };

  const tiles = (entries, offset, isPinned) =>
    entries.map((entry, index) => (
      <LauncherTile
        key={entry.key}
        entry={entry}
        detail={isPinned ? entry.shortcut : detailFor(entry)}
        pinned={isPinned}
        cursor={offset + index === cursor}
        onOpen={() => open(entry)}
        onHover={() => setCursor(offset + index)}
      />
    ));

  return (
    <Overlay
      label="All modules"
      onClose={onClose}
      className="items-end md:items-stretch md:bg-transparent"
      panelClassName="flex max-h-[85dvh] w-full flex-col gap-3 overflow-y-auto rounded-t-xl border bg-surface-raised p-4 shadow-dialog contrast:border-2 md:absolute md:w-[min(760px,calc(100vw-140px))] md:rounded-xl"
      style={anchorStyle(anchor)}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="flex-1 font-sans text-title-2 text-text">All modules</h2>
        <p className="flex flex-wrap items-center gap-1.5 font-sans text-caption text-text-muted">
          Type to filter · <KeyCombo combo={shortcuts.submit} /> open · <KeyCombo combo="P" /> pin to rail · <KeyCombo combo={shortcuts.close} />
        </p>
      </div>
      <SearchField
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setCursor(0);
        }}
        onKeyDown={handleKeyDown}
        placeholder="Find a module"
        aria-label="Find a module"
        shortcut={moreShortcut}
      />
      {shownPinned.length > 0 && <p className="font-sans text-overline uppercase text-text-muted">Pinned to rail</p>}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">{tiles(shownPinned, 0, true)}</div>
      {shownOthers.length > 0 && <p className="font-sans text-overline uppercase text-text-muted">More</p>}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">{tiles(shownOthers, shownPinned.length, false)}</div>
      {all.length === 0 && <p className="py-6 text-center font-sans text-body-sm text-text-muted">Nothing matches “{query}”.</p>}
    </Overlay>
  );
}
