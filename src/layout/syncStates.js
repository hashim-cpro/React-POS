export const SYNC_STATES = {
  local: { label: "Not backed up", pill: "border-border bg-surface text-text-secondary", dot: "bg-warning" },
  loading: { label: "Loading…", pill: "border-border bg-surface text-text-secondary", dot: "bg-info" },
  offline: { label: "Offline", pill: "border-transparent bg-warning-soft text-warning-text", dot: "bg-warning" },
  signedOut: { label: "Sign in to save", pill: "border-transparent bg-danger-soft text-danger-text", dot: "bg-danger" },
  failed: { label: "Not saved · Review", pill: "border-transparent bg-danger-soft text-danger-text", dot: "bg-danger" },
  retrying: { label: "Retrying…", pill: "border-transparent bg-warning-soft text-warning-text", dot: "bg-warning" },
  saving: { label: "Saving…", pill: "border-border bg-surface text-text-secondary", dot: "bg-info" },
  saved: { label: "Saved", pill: "border-border bg-surface text-text-secondary", dot: "bg-success" },
};

export const issueTitle = (issue) => (issue.label ? issue.label.charAt(0).toUpperCase() + issue.label.slice(1) : "Change");

const changes = (count) => `${count} ${count === 1 ? "change" : "changes"}`;

export const syncStateOf = ({ user, online, sync }) => {
  if (!user) return "local";
  if (sync.paused === "auth") return "signedOut";
  if (sync.issues.length) return "failed";
  if (!online) return "offline";
  if (sync.phase === "loading" || sync.phase === "error") return "loading";
  if (sync.nextRetryAt) return "retrying";
  if (sync.pending || sync.sending) return "saving";
  return "saved";
};

export const syncHint = (state, sync) =>
  ({
    local: "Sign in to back up your data. Until then it's kept on this device.",
    loading: sync.loadError ? `${sync.loadError.message} Trying again automatically.` : "Getting the latest data from the server.",
    offline: sync.pending ? `${changes(sync.pending)} kept on this device. They'll be sent when you're back online.` : "Changes are kept on this device and sent when you're back online.",
    signedOut: `Your session ended. ${sync.pending ? `${changes(sync.pending)} are kept on this device. ` : ""}Sign in again to keep saving.`,
    failed: "Some changes couldn't be saved. They're kept on this device until you retry or discard them.",
    retrying: `${sync.lastError?.message ?? "The server didn't respond."} ${changes(sync.pending)} waiting.`,
    saving: `Sending ${changes(Math.max(1, sync.pending))}.`,
    saved: "Every change reached the server.",
  })[state];

export const RETRYABLE_STATES = ["failed", "offline", "retrying", "signedOut", "loading"];
