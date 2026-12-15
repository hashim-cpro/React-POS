import cx from "../../lib/cx";

export default function SummaryStrip({ label, className, children }) {
  return (
    <section
      aria-label={label}
      className={cx(
        "grid shrink-0 grid-cols-2 overflow-hidden rounded-lg border bg-surface shadow-card @md:auto-cols-[minmax(0,1fr)] @md:grid-flow-col @md:grid-cols-none",
        className
      )}
    >
      {children}
    </section>
  );
}
