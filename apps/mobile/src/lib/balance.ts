import { formatAmount, formatMoney } from "@orderup/domain";

export type BalanceSide = "owedToUs" | "weOwe" | "settled";

export const sideOf = (balance: number): BalanceSide => {
  if (balance > 0) return "owedToUs";
  if (balance < 0) return "weOwe";
  return "settled";
};

export const SIDE_LABELS: Record<BalanceSide, string> = { owedToUs: "Owes you", weOwe: "You owe", settled: "Settled" };

export const formatBalance = (balance: number): string => formatMoney(Math.abs(balance));

export const drCr = (balance: number): string => (balance === 0 ? formatAmount(0) : `${formatAmount(Math.abs(balance))} ${balance > 0 ? "Dr" : "Cr"}`);

export const dueWording = (balance: number): string => {
  if (balance > 0) return `Balance due from you: ${formatMoney(balance)}`;
  if (balance < 0) return `Balance due to you: ${formatMoney(-balance)}`;
  return "Your account is settled";
};
