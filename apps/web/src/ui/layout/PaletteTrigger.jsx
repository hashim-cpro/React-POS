import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../app/shortcuts";
import Button from "../components/Button";
import KeyCombo from "../components/KeyCombo";

export default function PaletteTrigger({ onOpen }) {
  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        className="hidden h-control-md w-[calc(260px*var(--fs-ui))] min-w-[200px] items-center gap-2 whitespace-nowrap rounded-md border bg-surface pl-3 pr-2 font-text text-body text-text-muted transition-colors duration-instant hover:border-border-strong @xl:flex"
      >
        <MagnifyingGlassIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="truncate">Search or run a command</span>
        <KeyCombo combo={shortcuts.commandPalette} className="ml-auto shrink-0" />
      </button>
      <Button variant="ghost" icon={MagnifyingGlassIcon} aria-label="Search or run a command" onClick={onOpen} className="@xl:hidden" />
    </>
  );
}
