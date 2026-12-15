import { BanknotesIcon, CreditCardIcon, UserIcon } from "@heroicons/react/24/outline";

export const PAYMENT_METHODS = [
  { value: "cash", label: "Cash", icon: BanknotesIcon },
  { value: "card", label: "Card", icon: CreditCardIcon },
  { value: "credit", label: "Credit", icon: UserIcon },
].map((method, index) => ({ ...method, shortcut: String(index + 1) }));

const OTHER_LABELS = { mobile: "Mobile", bank: "Bank", swap: "Swap" };

export const paymentMethodLabel = (value) =>
  PAYMENT_METHODS.find((method) => method.value === value)?.label ?? OTHER_LABELS[value] ?? value;

export const paymentSummary = (payments) => [...new Set(payments.map((payment) => paymentMethodLabel(payment.method)))].join(" + ");
