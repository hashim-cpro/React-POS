import { toPaisa, toRupees } from "../money";

export const partyToLegacy = (party, balance) => ({
  id: party.id,
  name: party.name,
  phone: party.phone ?? "",
  wholesale: Boolean(party.wholesale),
  priceList: party.priceTier ?? "retail",
  discount: (party.discountBasisPoints ?? 0) / 100,
  termsDays: party.termsDays ?? 0,
  balance: toRupees(balance),
  isSupplier: Boolean(party.isSupplier),
  isCustomer: Boolean(party.isCustomer),
  creditLimit: party.creditLimit === null || party.creditLimit === undefined ? null : toRupees(party.creditLimit),
});

export const legacyToParty = (party) => ({
  name: party.name,
  phone: party.phone || null,
  wholesale: Boolean(party.wholesale),
  priceTier: party.priceList === "wholesale" ? "wholesale" : "retail",
  discountBasisPoints: Math.round((Number(party.discount) || 0) * 100),
  termsDays: Math.round(Number(party.termsDays) || 0),
  isCustomer: party.isCustomer ?? true,
  isSupplier: party.isSupplier ?? false,
  ...(party.creditLimit === undefined ? {} : { creditLimit: party.creditLimit === null ? null : toPaisa(party.creditLimit) }),
});
