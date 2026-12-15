import { useState } from "react";

export default function MenuNameField({ value, label, glyph, autoFocus = false, onCommit }) {
  const [draft, setDraft] = useState(value);

  const commit = () => {
    const name = draft.trim();
    if (name && name !== value) onCommit(name);
    else setDraft(value);
  };

  return (
    <label className="mb-1 flex h-[34px] shrink-0 items-center gap-2 rounded-md border border-accent bg-surface px-2.5 font-sans text-label text-text shadow-[0_0_0_3px_var(--accent-ghost)]">
      {glyph}
      <input
        value={draft}
        aria-label={label}
        data-autofocus={autoFocus ? "" : undefined}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          commit();
        }}
        className="h-full min-w-0 flex-1 bg-transparent font-medium focus-visible:outline-none"
      />
    </label>
  );
}
