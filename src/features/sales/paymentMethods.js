export const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "card", label: "Credit/Debit Card" },
  { value: "mobile", label: "Mobile Payment" },
  { value: "bank", label: "Bank Transfer" },
];

export const paymentMethodLabel = (value) =>
  PAYMENT_METHODS.find((method) => method.value === value)?.label ?? value;
