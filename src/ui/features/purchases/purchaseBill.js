import { sumBy } from "../../../lib/math";

export const PAYMENT_TERMS = [
  { value: "paid", label: "Paid" },
  { value: "credit", label: "On credit" },
  { value: "part", label: "Part" },
];

export const emptyDraft = (supplier = "") => ({
  supplier,
  invoiceNo: "",
  date: "",
  lines: [],
  freight: "",
  payment: "paid",
  paid: "",
});

export const lineTotal = (line) => (Number(line.quantity) || 0) * (Number(line.cost) || 0);

export const linesTotal = (lines) => sumBy(lines, lineTotal);

export const unitCount = (lines) => sumBy(lines, (line) => line.quantity);

export const billTotal = (bill) => linesTotal(bill.lines) + (Number(bill.freight) || 0);

export const billBalance = (bill) => {
  if (bill.payment === "credit") return bill.total ?? billTotal(bill);
  if (bill.payment === "part") return Math.max(0, (bill.total ?? billTotal(bill)) - (Number(bill.paid) || 0));
  return 0;
};

export const costChange = (line) => (line.lastCost == null || line.isNew ? 0 : line.cost - line.lastCost);

export const hasContent = (draft) => Boolean(draft && (draft.lines.length || draft.invoiceNo || draft.freight));

export const toNumber = (value) => Number(value) || 0;

export const normalizeLines = (lines) =>
  lines.map((line) => ({ ...line, quantity: toNumber(line.quantity), cost: toNumber(line.cost), sellPrice: toNumber(line.sellPrice) }));

export const restockQuantity = (product) => Math.max(1, (product.minStockLevel || 5) * 2 - Math.max(0, product.quantity));

export const lineFromProduct = (product, extra) => ({
  productId: product.id,
  name: product.name,
  lastCost: product.purchaseRate ?? null,
  cost: product.purchaseRate ?? 0,
  sellPrice: product.retailPrice ?? 0,
  isNew: false,
  ...extra,
});
