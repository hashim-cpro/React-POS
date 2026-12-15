import { format, isToday, isYesterday } from "date-fns";
import { toDateInput } from "../../../lib/format";
import { itemCount } from "./billItems";
import { billProfit, billStatus, isReturn } from "./billFigures";
import { billNumber } from "./salesSlice";

const dayLabel = (value) => {
  const date = new Date(value);
  const named = format(date, "EEE d MMM");
  if (isToday(date)) return `Today, ${named}`;
  if (isYesterday(date)) return `Yesterday, ${named}`;
  return named;
};

const COLUMNS = [
  { field: "bill", pinned: true, width: 96 },
  { field: "time", width: 80 },
  { field: "customer", width: 200 },
  { field: "items", width: 300 },
  { field: "payment", width: 140 },
  { field: "total", total: "sum" },
];

const billsView = (id, name, extra) => ({
  id,
  name,
  layout: "table",
  shared: true,
  locked: false,
  rows: "compact",
  columns: COLUMNS,
  filters: [],
  sort: [{ field: "date", dir: "desc" }],
  group: { field: "day" },
  showCount: false,
  ...extra,
});

export const salesHistoryList = {
  page: "sales",
  label: "Sales history",
  path: "/sales/history",
  noun: { one: "bill", many: "bills" },
  keyField: "bill",
  searchPlaceholder: "Bill number, customer or product",
  fields: [
    { id: "bill", name: "Bill", type: "text", width: 96, get: billNumber },
    { id: "date", name: "Date", type: "date", width: 112, get: (sale) => sale.date },
    {
      id: "day",
      name: "Day",
      type: "date",
      width: 160,
      get: (sale) => toDateInput(sale.date),
      bucket: (value) => value,
      formatValue: dayLabel,
    },
    { id: "time", name: "Time", type: "text", width: 80, get: (sale) => format(new Date(sale.date), "HH:mm") },
    { id: "customer", name: "Customer", type: "text", width: 200, get: (sale) => sale.partyName ?? "Walk-in" },
    { id: "items", name: "Items", type: "number", width: 300, get: (sale) => itemCount(sale.items) },
    { id: "products", name: "Products", type: "text", width: 300, get: (sale) => sale.items.map((item) => item.name).join(", ") },
    { id: "payment", name: "Payment", type: "select", width: 140, get: billStatus },
    { id: "type", name: "Type", type: "select", width: 104, get: (sale) => (isReturn(sale) ? "Return" : "Sale") },
    { id: "mode", name: "Mode", type: "select", width: 104, get: (sale) => (sale.billType === "wholesale" ? "Wholesale" : "Retail") },
    { id: "total", name: "Total", type: "money", width: 112, searchable: true, get: (sale) => sale.total, tone: (value) => (value < 0 ? "danger" : undefined) },
    { id: "due", name: "Due", type: "money", width: 104, get: (sale) => sale.due ?? 0, tone: (value) => (value > 0 ? "warning" : undefined) },
    { id: "profit", name: "Profit", type: "money", width: 104, get: billProfit },
  ],
  phone: { figure: "total", meta: ["time", "customer"], status: "payment" },
  views: [
    billsView("sales-bills", "Bills"),
    billsView("sales-credit", "Credit due", { countTone: "warning", filters: [{ field: "payment", op: "in", value: ["Credit due"] }] }),
    billsView("sales-refunds", "Refunds", { countTone: "danger", filters: [{ field: "type", op: "in", value: ["Return"] }] }),
    billsView("sales-wholesale", "Wholesale", { filters: [{ field: "mode", op: "in", value: ["Wholesale"] }] }),
  ],
};
