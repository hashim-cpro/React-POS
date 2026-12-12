import cx from "../lib/cx";
import Text from "./Text";

export default function Card({ title, actions, flush = false, className, children }) {
  return (
    <section className={cx("rounded-card border border-border bg-surface text-content shadow", className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4">
          {title && (
            <Text as="h2" variant="title">
              {title}
            </Text>
          )}
          {actions}
        </header>
      )}
      <div className={cx(!flush && "p-4")}>{children}</div>
    </section>
  );
}
