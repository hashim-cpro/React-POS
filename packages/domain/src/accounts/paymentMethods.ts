import type { SystemAccountKey } from "./systemAccounts.ts";

export const PAYMENT_METHOD_KINDS = ["cash", "bank", "wallet", "cheque", "card"] as const;

export type PaymentMethodKind = (typeof PAYMENT_METHOD_KINDS)[number];

export interface DefaultPaymentMethod {
  name: string;
  kind: PaymentMethodKind;
  systemKey: SystemAccountKey;
}

export const defaultPaymentMethods = (): DefaultPaymentMethod[] => [
  { name: "Cash", kind: "cash", systemKey: "cash" },
  { name: "Bank transfer", kind: "bank", systemKey: "bank" },
  { name: "JazzCash", kind: "wallet", systemKey: "jazzcash" },
  { name: "Easypaisa", kind: "wallet", systemKey: "easypaisa" },
  { name: "Cheque", kind: "cheque", systemKey: "cheques_in_hand" },
  { name: "Card", kind: "card", systemKey: "bank" },
  { name: "Return credit", kind: "cash", systemKey: "cash" },
];
