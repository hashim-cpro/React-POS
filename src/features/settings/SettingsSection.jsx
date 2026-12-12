import Card from "../../components/Card";

export default function SettingsSection({ title, description, children }) {
  return (
    <Card padding="none" className="overflow-hidden">
      <header className="px-4 py-4 lg:px-5">
        <h2 className="font-sans text-title-2 text-text">{title}</h2>
        {description && <p className="font-sans text-caption text-text-muted">{description}</p>}
      </header>
      {children}
    </Card>
  );
}
