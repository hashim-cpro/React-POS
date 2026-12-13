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
        className="hidden h-control-md min-w-[260px] items-center gap-2 rounded-md border bg-surface pl-3 pr-2 font-text text-body text-text-muted transition-colors duration-instant hover:border-border-strong lg:flex"
      >
        <MagnifyingGlassIcon className="h-4 w-4" aria-hidden="true" />
        Search or run a command
        <KeyCombo combo={shortcuts.commandPalette} className="ml-auto" />
      </button>
      <Button variant="ghost" icon={MagnifyingGlassIcon} aria-label="Search or run a command" onClick={onOpen} className="lg:hidden" />
    </>
  );
}
