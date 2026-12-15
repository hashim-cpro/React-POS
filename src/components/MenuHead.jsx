import { ChevronLeftIcon } from "@heroicons/react/24/outline";

export default function MenuHead({ onBack, action, children }) {
  return (
    <div className="mb-1 flex min-h-9 shrink-0 items-center gap-1.5 border-b px-1 pb-1 font-sans text-label font-semibold text-text">
      {onBack && (
        <button type="button" aria-label="Back" onClick={onBack} className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-text-muted hover:bg-accent-ghost hover:text-text">
          <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      {children}
      {action && <span className="ml-auto">{action}</span>}
    </div>
  );
}
