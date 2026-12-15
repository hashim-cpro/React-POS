import Card from "../../components/Card";

export default function SettingsSection({ id, title, description, aside, children }) {
  return (
    <Card padding="none" className="overflow-hidden">
      <header id={id} className="flex scroll-mt-4 flex-wrap items-center gap-3 px-4 py-3.5">
        <div className="min-w-0 flex-1">
          <h2 className="font-sans text-title-3 text-text">{title}</h2>
          {description && <p className="font-sans text-caption text-text-muted">{description}</p>}
        </div>
        {aside}
      </header>
      {children}
    </Card>
  );
}
