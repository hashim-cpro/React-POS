const fieldBase =
  "w-full rounded-md border text-body text-text transition-colors duration-fast focus-within:border-accent focus-within:bg-surface focus-within:shadow-[0_0_0_3px_var(--accent-ghost)] has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-[0.45] disabled:cursor-not-allowed disabled:opacity-[0.45]";

const restingSurface = "border-transparent bg-field contrast:border-border-strong";

const ghostSurface = "border-transparent bg-transparent hover:bg-field";

const invalidSurface = "border-danger bg-surface";

const surfaceOf = (invalid, ghost) => {
  if (invalid) return invalidSurface;
  return ghost ? ghostSurface : restingSurface;
};

export const fieldSurface = (invalid = false, ghost = false) => `${fieldBase} ${surfaceOf(invalid, ghost)}`;

export const affixText = "shrink-0 font-sans text-label-sm text-text-muted";
