import { format, isToday, isYesterday, startOfWeek } from "date-fns";
import { toDateInput } from "../../../lib/format";

export const PAID_FROM = ["Drawer", "Bank"];

export const REPEATS = ["Weekly", "Monthly", "Yearly"];

const dayLabel = (value) => {
  const date = new Date(value);
  if (isToday(date)) return "Today";
  return isYesterday(date) ? "Yesterday" : format(date, "d MMM");
};

const weekStart = (value) => (value ? toDateInput(startOfWeek(new Date(value), { weekStartsOn: 1 })) : null);

const COLUMNS = [
  { field: "date", pinned: true, width: 96 },
  { field: "category", width: 132 },
  { field: "note", width: 180 },
  { field: "paidFrom" },
  { field: "repeats" },
  { field: "amount", total: "sum" },
];

const listView = (id, name, extra) => ({
  id,
  name,
  layout: "table",
  shared: true,
  locked: false,
  rows: "compact",
  columns: COLUMNS,
  filters: [],
  sort: [{ field: "date", dir: "desc" }],
  group: null,
  showCount: false,
  ...extra,
});

export const expensesList = {
  page: "expenses",
  label: "Expenses",
  path: "/expenses",
  noun: { one: "expense", many: "expenses" },
  keyField: "date",
  searchPlaceholder: "Note, category or amount",
  filterChips: ["category", "paidFrom"],
  fields: [
    { id: "date", name: "Date", type: "date", width: 96, get: (expense) => expense.date, formatValue: dayLabel },
    { id: "category", name: "Category", type: "select", width: 132, display: "swatch", get: (expense) => expense.category },
    { id: "note", name: "Note", type: "text", width: 180, get: (expense) => expense.description || null },
    { id: "paidFrom", name: "Paid from", type: "select", width: 96, get: (expense) => expense.paidFrom ?? "Drawer" },
    { id: "repeats", name: "Repeats", type: "select", width: 96, get: (expense) => expense.repeats || null },
    { id: "amount", name: "Amount", type: "money", width: 104, searchable: true, get: (expense) => expense.amount },
    {
      id: "week",
      name: "Week",
      type: "date",
      width: 120,
      get: (expense) => weekStart(expense.date),
      bucket: (value) => value,
      formatValue: (value) => `Week of ${format(new Date(value), "d MMM")}`,
    },
  ],
  phone: { figure: "amount", meta: ["date", "note"], status: "paidFrom" },
  views: [
    listView("expenses-list", "List"),
    listView("expenses-category", "By category", { group: { field: "category" }, sort: [{ field: "amount", dir: "desc" }] }),
    listView("expenses-week", "By week", { group: { field: "week" } }),
  ],
};
