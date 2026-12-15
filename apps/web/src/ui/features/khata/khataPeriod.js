import { subMonths } from "date-fns";
import { toDateInput } from "../../../lib/format";

const EARLIEST = "2000-01-01";

export const PERIODS = [
  { value: "3", label: "3 months" },
  { value: "6", label: "6 months" },
  { value: "12", label: "1 year" },
  { value: "all", label: "All" },
];

export const DEFAULT_PERIOD = "6";

export const periodRange = (period, now = new Date()) => ({ from: period === "all" ? EARLIEST : toDateInput(subMonths(now, Number(period))), to: toDateInput(now) });
