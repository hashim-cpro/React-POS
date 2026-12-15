import { addDays, isValid, parse, startOfDay } from "date-fns";

const FORMATS = ["d MMM yyyy", "d MMM", "d MMMM yyyy", "d MMMM", "yyyy-MM-dd", "d/M/yyyy", "d/M", "d.M.yyyy", "d.M"];

const relative = (text, today) => {
  if (/^(t|today)$/i.test(text)) return today;
  if (/^(y|yesterday)$/i.test(text)) return addDays(today, -1);
  const offset = text.match(/^([+-])\s*(\d+)$/);
  return offset ? addDays(today, Number(offset[2]) * (offset[1] === "-" ? -1 : 1)) : null;
};

export default function parseDateShorthand(value, now = new Date()) {
  const text = String(value ?? "").trim();
  const today = startOfDay(now);
  if (!text) return today;
  const shorthand = relative(text, today);
  if (shorthand) return shorthand;
  const parsed = FORMATS.map((pattern) => parse(text, pattern, today)).find(isValid);
  return parsed ? startOfDay(parsed) : null;
}
