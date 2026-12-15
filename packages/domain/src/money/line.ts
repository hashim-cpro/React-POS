import { MoneyError } from "../errors.ts";
import { assertPaisa } from "./paisa.ts";
import { multiplyQuantity } from "./quantity.ts";
import { taxInsideInclusive, taxOnExclusive } from "./tax.ts";

export interface LineInput {
  quantity: number;
  unitPrice: number;
  discountAmount?: number;
  taxBasisPoints?: number;
  taxInclusive?: boolean;
}

export interface LineAmounts {
  grossAmount: number;
  discountAmount: number;
  taxAmount: number;
  lineTotal: number;
}

export const lineAmounts = ({ quantity, unitPrice, discountAmount = 0, taxBasisPoints = 0, taxInclusive = false }: LineInput): LineAmounts => {
  assertPaisa(discountAmount, "discount");
  const entered = multiplyQuantity(quantity, unitPrice);
  if (discountAmount < 0 || discountAmount > Math.abs(entered)) throw new MoneyError("discount must be between zero and the line amount");
  const afterDiscount = entered - discountAmount;
  if (taxInclusive) {
    const taxAmount = taxInsideInclusive(afterDiscount, taxBasisPoints);
    return { grossAmount: afterDiscount - taxAmount + discountAmount, discountAmount, taxAmount, lineTotal: afterDiscount };
  }
  const taxAmount = taxOnExclusive(afterDiscount, taxBasisPoints);
  return { grossAmount: entered, discountAmount, taxAmount, lineTotal: afterDiscount + taxAmount };
};
