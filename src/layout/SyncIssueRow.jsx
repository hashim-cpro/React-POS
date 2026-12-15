import Button from "../components/Button";
import { discardSyncIssue, retrySync } from "../store/syncBridge";
import { issueTitle } from "./syncStates";

export default function SyncIssueRow({ issue }) {
  return (
    <li className="flex flex-col gap-2 border-t border-border pt-3">
      <div>
        <p className="font-sans text-label text-text">{issueTitle(issue)}</p>
        <p className="font-sans text-caption text-text-muted">{issue.message}</p>
        {issue.detail && issue.detail !== issue.message && <p className="font-sans text-caption text-text-muted">{issue.detail}</p>}
      </div>
      <div className="flex gap-2">
        {issue.canRetry && (
          <Button size="sm" variant="secondary" onClick={() => retrySync(issue.id)}>
            Retry
          </Button>
        )}
        {issue.canDiscard && (
          <Button size="sm" variant="ghost" onClick={() => discardSyncIssue(issue.id)}>
            {issue.canRetry ? "Discard change" : "Dismiss"}
          </Button>
        )}
      </div>
    </li>
  );
}
