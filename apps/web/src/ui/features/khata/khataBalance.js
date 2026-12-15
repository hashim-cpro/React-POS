import { formatMoney } from "../../../lib/format";

export const owedToUs = (balance) => Math.max(0, balance);

export const owedByUs = (balance) => Math.max(0, -balance);

export const balanceLabel = (balance) => {
  if (balance > 0) return "Owes you";
  return balance < 0 ? "You owe" : "Settled";
};

export const balanceText = (balance) => (balance === 0 ? "Settled" : `${balanceLabel(balance)} ${formatMoney(Math.abs(balance))}`);

export const partyKind = (party) => {
  if (party.isSupplier && party.isCustomer) return "Both";
  return party.isSupplier ? "Supplier" : "Customer";
};

export const supplierSign = (party) => (party.isSupplier && !party.isCustomer ? -1 : 1);
