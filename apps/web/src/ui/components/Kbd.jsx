import cx from "../../lib/cx";

const tones = {
  default: "border-border border-b-2 bg-surface-sunken text-text-secondary",
  inherit: "border-current bg-transparent text-current opacity-80",
};

export default function Kbd({ tone = "default", children }) {
  return (
    <kbd
      className={cx(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-xs border px-1.5 font-sans text-kbd not-italic",
        tones[tone]
      )}
    >
      {children}
    </kbd>
  );
}
