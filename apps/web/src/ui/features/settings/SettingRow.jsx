import cx from "../../../lib/cx";

export default function SettingRow({ id, title, description, disabled = false, children }) {
  return (
    <div id={id} className={cx("grid scroll-mt-4 grid-cols-1 items-center gap-3 border-t px-4 py-3.5 @md:grid-cols-[1fr_auto] @md:gap-4", disabled && "opacity-50")}>
      <div className="min-w-0">
        <p className="font-sans text-label text-text">{title}</p>
        {description && <p className="font-sans text-caption text-text-muted">{description}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}
