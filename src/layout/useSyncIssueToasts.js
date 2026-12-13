import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import useToast from "../hooks/useToast";
import { retrySync } from "../store/syncBridge";
import { selectSyncIssues } from "../store/syncSlice";
import { issueTitle } from "./syncStates";

export default function useSyncIssueToasts() {
  const issues = useSelector(selectSyncIssues);
  const showToast = useToast();
  const announced = useRef(new Set());

  useEffect(() => {
    issues
      .filter((issue) => !announced.current.has(issue.id))
      .forEach((issue) => {
        announced.current.add(issue.id);
        showToast({
          tone: "error",
          message: `${issueTitle(issue)} wasn't saved. ${issue.message}`,
          actions: issue.canRetry ? [{ label: "Retry", onClick: () => retrySync(issue.id) }] : undefined,
        });
      });
  }, [issues, showToast]);
}
