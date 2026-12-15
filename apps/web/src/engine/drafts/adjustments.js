import { toPaisa, toRupees } from "../money";

export const adjustmentToColumns = (adjustment) =>
  adjustment
    ? { discountKind: adjustment.kind, discountValue: adjustment.kind === "percent" ? Math.round(adjustment.value * 100) : toPaisa(adjustment.value) }
    : { discountKind: null, discountValue: null };

export const columnsToAdjustment = (row) =>
  row.discountKind ? { kind: row.discountKind, value: row.discountKind === "percent" ? row.discountValue / 100 : toRupees(row.discountValue) } : null;
