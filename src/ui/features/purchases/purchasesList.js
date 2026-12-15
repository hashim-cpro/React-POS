import { billBalance, PAYMENT_TERMS, unitCount } from "./purchaseBill";

const termLabel = (value) => PAYMENT_TERMS.find((term) => term.value === value)?.label ?? "Paid";

const balanceTone = (value) => (value > 0 ? "warning" : undefined);

const COLUMNS = [
  { field: "date", pinned: true, width: 112 },
  { field: "supplier", width: 200 },
  { field: "invoice" },
  { field: "lines", total: "sum" },
  { field: "units", total: "sum" },
  { field: "payment" },
  { field: "balance", total: "sum" },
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
  group: null,
  ...extra,
});

export const purchasesList = {
  page: "purchases",
  label: "Purchases",
  path: "/purchases",
  noun: { one: "bill", many: "bills" },
  keyField: "date",
  searchPlaceholder: "Supplier, invoice or amount",
  fields: [
    { id: "date", name: "Date", type: "date", width: 112, get: (bill) => bill.date },
    { id: "supplier", name: "Supplier", type: "select", width: 200, get: (bill) => bill.supplier || null },
    { id: "invoice", name: "Invoice no.", type: "text", width: 128, display: "code", get: (bill) => bill.invoiceNo || null },
    { id: "lines", name: "Lines", type: "number", width: 80, get: (bill) => bill.lines.length },
    { id: "units", name: "Units", type: "number", width: 88, get: (bill) => unitCount(bill.lines) },
    { id: "payment", name: "Payment", type: "select", width: 112, get: (bill) => termLabel(bill.payment) },
    { id: "freight", name: "Freight", type: "money", width: 96, get: (bill) => bill.freight || 0 },
    { id: "balance", name: "Balance due", type: "money", width: 112, tone: balanceTone, get: billBalance },
    { id: "total", name: "Total", type: "money", width: 112, searchable: true, get: (bill) => bill.total },
  ],
  phone: { figure: "total", meta: ["date", "invoice"], status: "payment" },
  views: [
    billsView("purchases-bills", "Bills"),
    billsView("purchases-unpaid", "Unpaid", { countTone: "warning", filters: [{ field: "balance", op: "gt", value: 0 }], sort: [{ field: "date", dir: "asc" }] }),
    billsView("purchases-supplier", "By supplier", { group: { field: "supplier" }, sort: [{ field: "total", dir: "desc" }] }),
  ],
};
