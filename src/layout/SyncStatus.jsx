import { useSelector } from "react-redux";
import Button from "../components/Button";
import Popover from "../components/Popover";
import { selectUser } from "../features/auth/authSlice";
import useOnline from "../hooks/useOnline";
import cx from "../lib/cx";
import { retrySync } from "../store/syncBridge";
import { selectSyncStatus } from "../store/syncSlice";
import SyncIssueRow from "./SyncIssueRow";
import { RETRYABLE_STATES, SYNC_STATES, syncHint, syncStateOf } from "./syncStates";
import usePopover from "./usePopover";

export default function SyncStatus() {
  const user = useSelector(selectUser);
  const sync = useSelector(selectSyncStatus);
  const online = useOnline();
  const { open, toggle, containerRef } = usePopover();
  const state = syncStateOf({ user, online, sync });
  const { label, pill, dot } = SYNC_STATES[state];
  const hint = syncHint(state, sync);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label={`${label}. ${hint}`}
        aria-expanded={open}
        onClick={toggle}
        className={cx(
          "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 font-sans text-caption font-medium max-md:border-transparent max-md:bg-transparent max-md:px-1.5",
          pill
        )}
      >
        <span className={cx("h-2 w-2 rounded-full", dot)} aria-hidden="true" />
        <span className="max-md:sr-only">{label}</span>
      </button>
      {open && (
        <Popover className="flex max-h-[70vh] w-80 flex-col gap-3 overflow-y-auto p-3">
          <div>
            <p className="font-sans text-label text-text">{label}</p>
            <p className="font-sans text-caption text-text-muted">{hint}</p>
          </div>
          {RETRYABLE_STATES.includes(state) && (
            <Button size="sm" variant="secondary" onClick={() => retrySync()} disabled={!online}>
              Retry now
            </Button>
          )}
          {sync.issues.length > 0 && (
            <ul className="flex flex-col gap-3">
              {sync.issues.map((issue) => (
                <SyncIssueRow key={issue.id} issue={issue} />
              ))}
            </ul>
          )}
        </Popover>
      )}
    </div>
  );
}
