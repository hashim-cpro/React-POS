import { useDispatch, useSelector } from "react-redux";
import { selectIsSyncing, selectUser } from "../features/auth/authSlice";
import useOnline from "../hooks/useOnline";
import cx from "../lib/cx";
import { selectSyncStatus, syncRetryRequested } from "../store/syncSlice";

const STATES = {
  local: { label: "Not backed up", hint: "Sign in to back up your data", pill: "border-border bg-surface text-text-secondary", dot: "bg-warning" },
  offline: { label: "Offline", hint: "Changes are kept on this device", pill: "border-transparent bg-warning-soft text-warning-text", dot: "bg-warning" },
  saving: { label: "Saving…", hint: "Saving your changes", pill: "border-border bg-surface text-text-secondary", dot: "bg-info" },
  failed: { label: "Not saved · Retry", hint: "Your changes are kept on this device. Click to retry", pill: "border-transparent bg-danger-soft text-danger-text", dot: "bg-danger" },
  saved: { label: "Saved", hint: "All changes saved", pill: "border-border bg-surface text-text-secondary", dot: "bg-success" },
};

const currentState = ({ user, online, syncing, status }) => {
  if (!user) return "local";
  if (!online) return "offline";
  if (syncing || status === "saving") return "saving";
  if (status === "failed") return "failed";
  return "saved";
};

export default function SyncStatus() {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const syncing = useSelector(selectIsSyncing);
  const status = useSelector(selectSyncStatus);
  const online = useOnline();
  const state = currentState({ user, online, syncing, status });
  const { label, hint, pill, dot } = STATES[state];

  return (
    <button
      type="button"
      title={hint}
      aria-label={`${label}. ${hint}`}
      disabled={state !== "failed"}
      onClick={() => dispatch(syncRetryRequested())}
      className={cx(
        "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 font-sans text-caption font-medium disabled:cursor-default max-md:border-transparent max-md:bg-transparent max-md:px-1.5",
        pill
      )}
    >
      <span className={cx("h-2 w-2 rounded-full", dot)} aria-hidden="true" />
      <span className="max-md:sr-only">{label}</span>
    </button>
  );
}
