import KeyCombo from "../../components/KeyCombo";

const HINTS = [
  { combo: "3 *", label: "qty" },
  { combo: "10 %", label: "discount" },
  { combo: "Mod ↑↓", label: "pick line" },
  { combo: "shortcutSheet", label: "all keys" },
];

export default function FindHints({ title }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <h2 className="font-sans text-title-3 text-text">{title}</h2>
      <p className="ml-auto hidden flex-wrap items-center gap-1.5 font-sans text-caption text-text-muted lg:flex touchonly:hidden">
        {HINTS.map(({ combo, label }, index) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            {index > 0 && <span aria-hidden="true">·</span>}
            <KeyCombo combo={combo} />
            {label}
          </span>
        ))}
      </p>
    </div>
  );
}
