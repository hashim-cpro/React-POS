import { assertPaisa } from "./money/paisa.ts";
import type { OwedToUs } from "./statements/sign.ts";

export type CreditCheck =
  | { status: "no_limit"; balanceAfter: OwedToUs }
  | { status: "within_limit"; balanceAfter: OwedToUs; headroom: number }
  | { status: "over_limit"; balanceAfter: OwedToUs; overBy: number };

export const creditCheck = (partyBalance: OwedToUs, newCredit: number, creditLimit: number | null | undefined): CreditCheck => {
  const balanceAfter = assertPaisa(partyBalance, "party balance") + assertPaisa(newCredit, "new credit");
  if (creditLimit === null || creditLimit === undefined) return { status: "no_limit", balanceAfter };
  const headroom = assertPaisa(creditLimit, "credit limit") - balanceAfter;
  return headroom >= 0 ? { status: "within_limit", balanceAfter, headroom } : { status: "over_limit", balanceAfter, overBy: -headroom };
};
