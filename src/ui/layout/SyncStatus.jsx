import { useDispatch, useSelector } from "react-redux";
import Button from "../components/Button";
import Popover from "../components/Popover";
import { selectIsSyncing, selectUser } from "../features/auth/authSlice";
import useOnline from "../hooks/useOnline";
import cx from "../../lib/cx";
import { selectSyncErrors, selectSyncStatus, syncRetryRequested } from "../../engine";
import usePopover from "./usePopover";

const STATES = {
  local: { label: "Not backed up", hint: "Sign in to back up your data. Until then it's kept on this device.", pill: "border-border bg-surface text-text-secondary", dot: "bg-warning" },
  offline: { label: "Offline", hint: "Changes are kept on this device and sent when you're back online.", pill: "border-transparent bg-warning-soft text-warning-text", dot: "bg-warning" },
  saving: { label: "Saving…", hint: "Sending your changes.", pill: "border-border bg-surface text-text-secondary", dot: "bg-info" },
  failed: { label: "Not saved · Retry", hint: "Couldn't save your changes. They're kept on this device.", pill: "border-transparent bg-danger-soft text-danger-text", dot: "bg-danger" },
  saved: { label: "Saved", hint: "Every change reached the server.", pill: "border-border bg-surface text-text-secondary", dot: "bg-success" },
};

const RETRYABLE = ["failed", "offline"];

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
  const [firstError] = Object.values(useSelector(selectSyncErrors));
  const online = useOnline();
  const { open, toggle, containerRef } = usePopover();
  const state = currentState({ user, online, syncing, status });
  const { label, pill, dot } = STATES[state];
  const hint = state === "failed" && firstError ? `${firstError.message} ${STATES.failed.hint}` : STATES[state].hint;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={`${label}. ${hint}`}
        aria-expanded={open}
        onClick={toggle}
        className={cx(
          "inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 font-sans text-caption font-medium @max-lg:border-transparent @max-lg:bg-transparent @max-lg:px-1.5",
          pill
        )}
      >
        <span className={cx("h-2 w-2 rounded-full", dot)} aria-hidden="true" />
        <span className="@max-lg:sr-only">{label}</span>
      </button>
      {open && (
        <Popover className="flex w-72 flex-col gap-3 p-3">
          <div>
            <p className="font-sans text-label text-text">{label}</p>
            <p className="font-sans text-caption text-text-muted">{hint}</p>
          </div>
          {RETRYABLE.includes(state) && (
            <Button size="sm" variant="secondary" onClick={() => dispatch(syncRetryRequested())} disabled={!online}>
              Retry
            </Button>
          )}
        </Popover>
      )}
    </div>
  );
}
