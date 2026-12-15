import { multiplyQuantity, unitAmountFor } from "../money/quantity.ts";
import { splitProportionally } from "../money/split.ts";

export interface CostedLine {
  lineTotal: number;
  taxAmount: number;
  baseQuantity: number;
}

export interface LineCost {
  costTotal: number;
  unitCost: number;
}

export const netAmount = (line: CostedLine): number => line.lineTotal - line.taxAmount;

export const lineCosts = (lines: readonly CostedLine[], billDiscount: number, extraCost: number): LineCost[] => {
  const shares = splitProportionally(extraCost - billDiscount, lines.map(netAmount));
  return lines.map((line, index) => {
    const costTotal = netAmount(line) + (shares[index] ?? 0);
    return { costTotal, unitCost: unitAmountFor(costTotal, line.baseQuantity) };
  });
};

export const lineDiscounts = (lines: readonly { discountAmount: number }[]): number => lines.reduce((total, line) => total + line.discountAmount, 0);

export interface ItemCostLine {
  baseQuantity: number;
  unitCost: number;
}

export const costOfLines = (lines: readonly ItemCostLine[]): number => lines.reduce((total, line) => total + multiplyQuantity(line.baseQuantity, line.unitCost), 0);
