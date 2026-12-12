import Card from "../../components/Card";
import Page from "../../components/Page";
import ThemePicker from "./ThemePicker";

export default function SettingsPage() {
  return (
    <Page>
      <Card title="Theme">
        <ThemePicker />
      </Card>
    </Page>
  );
}
