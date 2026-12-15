import Badge from "../../components/Badge";
import SettingRow from "../settings/SettingRow";
import { reportDescription } from "./reportLabels";

export default function ReportRow({ report }) {
  return (
    <SettingRow title={report.message} description={reportDescription(report)}>
      <Badge tone={report.sent ? "success" : "neutral"}>{report.sent ? "Sent" : "On this device"}</Badge>
    </SettingRow>
  );
}
