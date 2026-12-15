import SettingsSection from "../settings/SettingsSection";
import ReportRow from "./ReportRow";
import useReports from "./useReports";

export default function ReportList() {
  const reports = useReports();

  return (
    <SettingsSection
      id="recent-problems"
      title="Recent problems"
      description="Problems caught on this device and reports you wrote. They're sent automatically when you're signed in."
    >
      {reports.map((report) => (
        <ReportRow key={report.id} report={report} />
      ))}
      {reports.length === 0 && <p className="border-t px-4 py-6 text-center font-sans text-body-sm text-text-muted">No problems so far.</p>}
    </SettingsSection>
  );
}
