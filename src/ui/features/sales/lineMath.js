import { formatMoney, formatPercent } from "../../../lib/format";
import { sumBy } from "../../../lib/math";
import { maxDiscountPercent } from "../../../lib/pricing";
import { listPrice } from "./priceLists";

export const toCents = (value) => Math.round(value * 100) / 100;

export const adjustmentValue = (adjustment, base) => {
  if (!adjustment) return 0;
  const value = adjustment.kind === "percent" ? (base * adjustment.value) / 100 : adjustment.value;
  return toCents(Math.min(Math.max(0, value), Math.max(0, base)));
};

export const adjustmentLabel = (adjustment) =>
  `−${adjustment.kind === "percent" ? formatPercent(adjustment.value) : formatMoney(adjustment.value)}`;

export const priceLine = (item, billType, priceList) => {
  const tierPrice = listPrice(item, billType, priceList);
  const piecePrice = item.priceOverride ?? tierPrice;
  const unitPrice = piecePrice;
  const gross = toCents(unitPrice * item.quantity);
  const discountAmount = adjustmentValue(item.discount, gross);
  return {
    ...item,
    piecePrice,
    unitPrice,
    referencePrice: item.priceOverride === null ? item.retailPrice : tierPrice,
    gross,
    discountAmount,
    lineTotal: toCents(gross - discountAmount),
  };
};

export const maxLineDiscount = (line) => toCents((line.gross * Math.floor(maxDiscountPercent(line.piecePrice, line.purchaseRate))) / 100);

export const summarise = (lines, { billDiscount = null, partyPercent = 0, credit = 0 } = {}) => {
  const subtotal = toCents(sumBy(lines, (line) => line.gross));
  const lineDiscount = toCents(sumBy(lines, (line) => line.discountAmount));
  const net = subtotal - lineDiscount;
  const billDiscountValue = adjustmentValue(billDiscount, net);
  const partyDiscount = adjustmentValue(partyPercent ? { kind: "percent", value: partyPercent } : null, net - billDiscountValue);
  return {
    subtotal,
    discount: toCents(lineDiscount + billDiscountValue),
    billDiscount: billDiscountValue,
    partyDiscount,
    credit,
    total: toCents(net - billDiscountValue - partyDiscount - credit),
    count: sumBy(lines, (line) => line.quantity),
    units: sumBy(lines, (line) => line.quantity),
    lines: lines.length,
  };
};
