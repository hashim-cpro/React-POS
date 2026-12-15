import { sumBy } from "../../../lib/math";
import { toCents } from "./lineMath";
import { paymentSummary } from "./paymentMethods";

export const isReturn = (sale) => sale.type === "return";

export const billCost = (sale) => sumBy(sale.items, (item) => item.quantity * (item.purchaseRate ?? 0));

export const billProfit = (sale) => toCents(sale.total - billCost(sale));

export const billStatus = (sale) => {
  if (isReturn(sale)) return "Refund";
  if (sale.due > 0) return "Credit due";
  return paymentSummary(sale.payments.filter((payment) => payment.amount > 0)) || "Paid";
};

export const STATUS_TONES = { Refund: "danger", "Credit due": "warning" };
