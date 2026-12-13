import TextLink from "../../components/TextLink";
import cx from "../../lib/cx";

export default function TableCard({ title, link, className, children }) {
  return (
    <section className={cx("min-w-0 overflow-hidden rounded-lg border bg-surface shadow-card contrast:border-border", className)}>
      <div className="flex items-center gap-2 px-4 py-3.5">
        <h2 className="font-sans text-title-3 text-text">{title}</h2>
        {link && (
          <TextLink to={link.to} className="ml-auto">
            {link.label} →
          </TextLink>
        )}
      </div>
      {children}
    </section>
  );
}
