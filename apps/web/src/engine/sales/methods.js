const METHOD_IDS = {
  cash: "method-cash",
  card: "method-card",
  mobile: "method-jazzcash",
  bank: "method-bank-transfer",
  swap: "method-return-credit",
};

const LEGACY_METHODS = Object.fromEntries(Object.entries(METHOD_IDS).map(([method, id]) => [id, method]));

export const methodIdFor = (method) => METHOD_IDS[method] ?? METHOD_IDS.cash;

export const legacyMethodOf = (methodId) => LEGACY_METHODS[methodId] ?? "cash";

export const isTender = (payment) => payment.method !== "credit" && payment.amount > 0;
