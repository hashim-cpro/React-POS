export const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "card", label: "Card" },
  { value: "mobile", label: "Mobile" },
  { value: "bank", label: "Bank" },
].map((method, index) => ({ ...method, shortcut: String(index + 1) }));

export const paymentMethodLabel = (value) => PAYMENT_METHODS.find((method) => method.value === value)?.label ?? value;
