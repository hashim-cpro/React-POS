import type { Row } from "@orderup/sync";
import { flagOf, numberOf, textOf } from "./cells.ts";

export interface PartySummary {
  id: string;
  name: string;
  phone: string;
  whatsapp: string;
  area: string;
  termsDays: number;
  isCustomer: boolean;
  isSupplier: boolean;
}

export const partyFromRow = (row: Row): PartySummary => ({
  id: textOf(row.id),
  name: textOf(row.name),
  phone: textOf(row.phone),
  whatsapp: textOf(row.whatsapp),
  area: textOf(row.area),
  termsDays: numberOf(row.termsDays),
  isCustomer: flagOf(row.isCustomer),
  isSupplier: flagOf(row.isSupplier),
});

export const messagingNumberOf = (party: PartySummary): string => party.whatsapp || party.phone;

const roleOf = (party: PartySummary): string => {
  if (party.isCustomer && party.isSupplier) return "Customer and supplier";
  return party.isSupplier ? "Supplier" : "Customer";
};

export const partyDetails = (party: PartySummary): string => [roleOf(party), party.area, party.phone].filter(Boolean).join(" · ");
