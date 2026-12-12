export default function SettingRow({ title, description, children }) {
  return (
    <div className="flex flex-col gap-3 border-t px-4 py-3.5 md:flex-row md:items-center md:justify-between lg:px-5">
      <div className="min-w-0">
        <p className="font-sans text-label text-text">{title}</p>
        {description && <p className="font-sans text-caption text-text-muted">{description}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  );
}
