import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfDay,
  endOfMonth,
  format,
  getHours,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
} from "date-fns";

export const PERIODS = [
  { value: "today", label: "Today" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "custom", label: "Custom" },
];

const DAY_HOURS = Array.from({ length: 24 }, (_, hour) => hour);

const hourBuckets = (start) => DAY_HOURS.map((hour) => ({ key: hour, label: String(hour), start: new Date(start.getTime() + hour * 3600000) }));

const dayBuckets = (start, end) => eachDayOfInterval({ start, end }).map((day) => ({ key: day.getTime(), label: format(day, "d"), start: day }));

const today = (now) => {
  const start = startOfDay(now);
  return {
    start,
    end: now,
    compareStart: subDays(start, 7),
    compareEnd: subDays(now, 7),
    compareFullEnd: endOfDay(subDays(start, 7)),
    compareLabel: `vs last ${format(now, "EEE")}`,
    compareName: `last ${format(now, "EEEE")}`,
    deltaLabel: `vs last ${format(now, "EEE")} at ${format(now, "HH:mm")}`,
    noun: "today",
    currentName: "Today",
    compareShort: `Last ${format(now, "EEE")}`,
    hourly: true,
    buckets: hourBuckets(start),
  };
};

const week = (now) => {
  const start = startOfWeek(now, { weekStartsOn: 1 });
  return {
    start,
    end: now,
    compareStart: subDays(start, 7),
    compareEnd: subDays(now, 7),
    compareFullEnd: endOfDay(subDays(start, 1)),
    compareLabel: "vs last week",
    compareName: "last week",
    deltaLabel: "vs last week so far",
    noun: "this week",
    currentName: "This week",
    compareShort: "Last week",
    hourly: false,
    buckets: dayBuckets(start, addDays(start, 6)),
  };
};

const month = (now) => {
  const start = startOfMonth(now);
  const previous = subMonths(start, 1);
  return {
    start,
    end: now,
    compareStart: previous,
    compareEnd: subMonths(now, 1),
    compareFullEnd: endOfMonth(previous),
    compareLabel: `vs ${format(previous, "MMM")}`,
    compareName: format(previous, "MMMM"),
    deltaLabel: `vs ${format(previous, "MMM")} so far`,
    noun: "this month",
    currentName: "This month",
    compareShort: format(previous, "MMM"),
    hourly: false,
    buckets: dayBuckets(start, endOfMonth(now)),
  };
};

const custom = (now, range) => {
  const start = startOfDay(new Date(range.from));
  const end = endOfDay(new Date(range.to));
  const length = differenceInCalendarDays(end, start) + 1;
  return {
    start,
    end: end > now ? now : end,
    compareStart: subDays(start, length),
    compareEnd: subDays(end > now ? now : end, length),
    compareFullEnd: subDays(end, length),
    compareLabel: `vs previous ${length} ${length === 1 ? "day" : "days"}`,
    compareName: `the previous ${length} ${length === 1 ? "day" : "days"}`,
    deltaLabel: `vs previous ${length} ${length === 1 ? "day" : "days"}`,
    noun: length === 1 ? format(start, "d MMM") : `${format(start, "d MMM")} to ${format(end, "d MMM")}`,
    currentName: "This range",
    compareShort: "Before",
    hourly: length === 1,
    buckets: length === 1 ? hourBuckets(start) : dayBuckets(start, end),
  };
};

const builders = { today, week, month, custom };

export const periodWindow = (period, range, now = new Date()) => builders[period](now, range);

export const bucketIndex = (window, date, origin) => {
  return window.hourly ? getHours(new Date(date)) : differenceInCalendarDays(new Date(date), origin);
};

export const isWithin = (date, start, end) => {
  const time = new Date(date).getTime();
  return time >= start.getTime() && time <= end.getTime();
};

export const currentBucket = (window, now = new Date()) => bucketIndex(window, now, window.start);
