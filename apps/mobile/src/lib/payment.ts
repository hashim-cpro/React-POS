import { parseMoney, type Payment } from "@orderup/domain";

export type AmountInput = { ok: true; amount: number } | { ok: false; problem: string };

export const paymentAmountOf = (text: string): AmountInput => {
  const parsed = parseMoney(text);
  if (!parsed.ok) return parsed;
  if (parsed.paisa <= 0) return { ok: false, problem: "Enter an amount above zero" };
  return { ok: true, amount: parsed.paisa };
};

export const directionFor = (balance: number): Payment["direction"] => (balance < 0 ? "made" : "received");

export const DIRECTION_LABELS: Record<Payment["direction"], string> = { received: "Payment received", made: "Payment made" };
