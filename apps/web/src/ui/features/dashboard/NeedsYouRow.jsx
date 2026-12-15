import cx from "../../../lib/cx";

const tones = {
  warning: "bg-warning-soft text-warning-text",
  danger: "bg-danger-soft text-danger-text",
  info: "bg-info-soft text-info-text",
  plain: "bg-surface-sunken text-icon",
};

export default function NeedsYouRow({ icon: Icon, tone = "plain", title, meta, children }) {
  return (
    <li className="grid grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-3 border-t py-2.5">
      <span className={cx("flex h-8 w-8 items-center justify-center rounded-md", tones[tone])} aria-hidden="true">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="font-sans text-label font-semibold text-text">{title}</p>
        <p className="truncate font-sans text-caption text-text-muted">{meta}</p>
      </div>
      {children}
    </li>
  );
}
