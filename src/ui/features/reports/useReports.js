import { useSyncExternalStore } from "react";
import { reporter } from "../../../engine";

export default function useReports() {
  return useSyncExternalStore(reporter.subscribeReports, reporter.listReports);
}
