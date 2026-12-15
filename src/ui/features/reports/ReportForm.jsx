import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import { reporter, reportsEnabled } from "../../../engine";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import Form from "../../components/Form";
import TextArea from "../../components/TextArea";
import useAutoFocus from "../../hooks/useAutoFocus";
import useShortcut from "../../hooks/useShortcut";
import useToast from "../../hooks/useToast";
import { selectUser } from "../auth/authSlice";
import CheckboxField from "../settings/CheckboxField";
import SettingsSection from "../settings/SettingsSection";

export default function ReportForm() {
  const showToast = useToast();
  const user = useSelector(selectUser);
  const [message, setMessage] = useState("");
  const [includeRecent, setIncludeRecent] = useState(true);
  const messageRef = useRef(null);
  const canSubmit = Boolean(message.trim());
  useAutoFocus(messageRef);

  const submit = () => {
    if (!canSubmit) return;
    reporter.submitUserReport({ message: message.trim(), includeRecent });
    setMessage("");
    const delivered = user && reportsEnabled();
    showToast({ message: delivered ? "Thanks, your report was sent." : "Thanks, your report is saved and will be sent when you sign in." });
    messageRef.current?.focus();
  };

  useShortcut(shortcuts.primaryAction, submit, { enabled: canSubmit, inFields: true });

  return (
    <SettingsSection id="report-problem" title="Report a problem" description="Tell us what went wrong or what you expected to happen.">
      <Form onSubmit={submit} className="flex flex-col gap-3 border-t px-4 py-3.5">
        <TextArea
          ref={messageRef}
          rows="4"
          aria-label="What happened?"
          placeholder="What happened?"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CheckboxField label="Include recent problems" checked={includeRecent} onChange={setIncludeRecent} />
          <Button type="submit" variant="primary" size="sm" shortcut={shortcuts.primaryAction} disabled={!canSubmit}>
            Send report
          </Button>
        </div>
      </Form>
    </SettingsSection>
  );
}
