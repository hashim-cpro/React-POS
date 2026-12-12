import cx from "../../lib/cx";

export default function ThemeSwatch({ theme, selected, onSelect }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => onSelect(theme.id)}
      className={cx(
        "flex flex-col overflow-hidden rounded-lg border text-left transition-colors duration-instant hover:border-border-strong",
        selected && "border-focus shadow-[0_0_0_1px_var(--focus)] hover:border-focus"
      )}
    >
      <span data-theme={theme.id} className="flex h-20 gap-1.5 bg-canvas p-2">
        <span className="flex w-6 flex-col items-center gap-1 rounded-sm bg-surface py-1.5 shadow-rail">
          <span className="h-3.5 w-3.5 rounded-xs bg-accent" />
          <span className="h-1 w-3 rounded-full bg-border-strong" />
          <span className="h-1 w-3 rounded-full bg-border-strong" />
        </span>
        <span className="flex flex-1 flex-col gap-1 rounded-sm border bg-surface p-1.5">
          <span className="h-1.5 w-3/4 rounded-full bg-text" />
          <span className="h-1.5 w-1/2 rounded-full bg-text-muted" />
          <span className="mt-auto flex gap-1">
            <span className="h-2.5 w-6 rounded-xs bg-accent" />
            <span className="h-2.5 w-4 rounded-xs bg-wholesale" />
            <span className="h-2.5 w-4 rounded-xs bg-success" />
          </span>
        </span>
      </span>
      <span className="flex items-center justify-between border-t bg-surface px-2.5 py-1.5 font-sans text-label-sm text-text">
        {theme.name}
        <span className="font-sans text-caption text-text-muted">{theme.scheme === "dark" ? "Dark" : "Light"}</span>
      </span>
    </button>
  );
}
