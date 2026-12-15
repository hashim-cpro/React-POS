import type { UnpaidDocument } from "@orderup/domain";
import { formatDate, formatDays } from "./dates.ts";

export interface DueStatus {
  label: string;
  overdue: boolean;
}

export const dueStatus = (document: Pick<UnpaidDocument, "overdueDays" | "dueOn">): DueStatus =>
  document.overdueDays > 0 ? { label: `Overdue ${formatDays(document.overdueDays)}`, overdue: true } : { label: `Due ${formatDate(document.dueOn)}`, overdue: false };
