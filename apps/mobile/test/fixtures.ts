import { unpaidDocuments, type OpenDocument } from "@orderup/domain";
import type { PartySummary } from "../src/lib/party.ts";

export const party = (overrides: Partial<PartySummary> = {}): PartySummary => ({
  id: "p1",
  name: "Karachi Bearings",
  phone: "0300-1234567",
  whatsapp: "",
  area: "Plaza",
  termsDays: 0,
  isCustomer: false,
  isSupplier: true,
  ...overrides,
});

export const openDocument = (overrides: Partial<OpenDocument> = {}): OpenDocument => ({
  targetTable: "sales",
  targetId: "s1",
  number: "S-T1-00001",
  date: "2026-01-01",
  amount: 100_000,
  partyId: "p1",
  ...overrides,
});

export const unpaid = (documents: readonly OpenDocument[], asOf: string, termsDays = 0) => unpaidDocuments(documents, [], asOf, { p1: termsDays, p2: termsDays });
