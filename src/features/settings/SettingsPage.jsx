import Card from "../../components/Card";
import Page from "../../components/Page";
import ThemeSettings from "./ThemeSettings";

export default function SettingsPage() {
  return (
    <Page>
      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-6 text-text-primary">Settings</h2>
        <div className="space-y-6">
          <ThemeSettings />
        </div>
      </Card>
    </Page>
  );
}
