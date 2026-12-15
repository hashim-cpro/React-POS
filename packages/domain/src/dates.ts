const DAY_MS = 86_400_000;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

const parts = (date: string): [number, number, number] | null => {
  const match = ISO_DATE.exec(date);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const check = new Date(Date.UTC(year, month - 1, day));
  return check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day ? [year, month, day] : null;
};

export const isIsoDate = (date: string): boolean => parts(date) !== null;

const toDayNumber = (date: string): number => {
  const parsed = parts(date);
  if (!parsed) throw new RangeError(`"${date}" is not a YYYY-MM-DD date`);
  return Date.UTC(parsed[0], parsed[1] - 1, parsed[2]) / DAY_MS;
};

const fromUtc = (time: number): string => new Date(time).toISOString().slice(0, 10);

export const addDays = (date: string, days: number): string => fromUtc((toDayNumber(date) + days) * DAY_MS);

export const daysBetween = (from: string, to: string): number => toDayNumber(to) - toDayNumber(from);

export const addMonths = (date: string, months: number): string => {
  const parsed = parts(date);
  if (!parsed) throw new RangeError(`"${date}" is not a YYYY-MM-DD date`);
  const [year, month, day] = parsed;
  const lastDay = new Date(Date.UTC(year, month - 1 + months + 1, 0)).getUTCDate();
  return fromUtc(Date.UTC(year, month - 1 + months, Math.min(day, lastDay)));
};
