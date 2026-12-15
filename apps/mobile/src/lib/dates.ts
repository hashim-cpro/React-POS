const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const pad = (value: number): string => String(value).padStart(2, "0");

export const isoDateOf = (date: Date): string => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const todayIso = (): string => isoDateOf(new Date());

export const formatDate = (iso: string): string => {
  const [year, month, day] = iso.slice(0, 10).split("-");
  return `${Number(day)} ${MONTHS[Number(month) - 1] ?? month} ${year}`;
};

export const formatDays = (days: number): string => (days === 1 ? "1 day" : `${days} days`);

export const formatDateTime = (iso: string): string => {
  const moment = new Date(iso);
  return `${formatDate(isoDateOf(moment))}, ${pad(moment.getHours())}:${pad(moment.getMinutes())}`;
};
