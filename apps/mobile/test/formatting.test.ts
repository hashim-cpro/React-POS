import { describe, expect, it } from "vitest";
import { drCr, dueWording, sideOf } from "../src/lib/balance.ts";
import { formatDate, formatDays, isoDateOf } from "../src/lib/dates.ts";
import { dueStatus } from "../src/lib/dueStatus.ts";
import { partyDetails } from "../src/lib/party.ts";
import { directionFor, paymentAmountOf } from "../src/lib/payment.ts";
import { isConfigured, normalizeSettings } from "../src/lib/serverSettings.ts";
import { syncHeadline } from "../src/lib/syncHeadline.ts";
import { party } from "./fixtures.ts";

describe("formatting helpers", () => {
  it("formats dates and day counts", () => {
    expect(formatDate("2026-12-05")).toBe("5 Dec 2026");
    expect(isoDateOf(new Date(2026, 0, 9))).toBe("2026-01-09");
    expect(formatDays(1)).toBe("1 day");
    expect(formatDays(4)).toBe("4 days");
  });

  it("words balances from the owner's side and the party's side", () => {
    expect([sideOf(5), sideOf(-5), sideOf(0)]).toEqual(["owedToUs", "weOwe", "settled"]);
    expect([drCr(12_345), drCr(-100), drCr(0)]).toEqual(["123.45 Dr", "1.00 Cr", "0.00"]);
    expect(dueWording(10_000)).toBe("Balance due from you: Rs 100.00");
  });

  it("describes due dates", () => {
    expect(dueStatus({ overdueDays: 4, dueOn: "2026-08-28" })).toEqual({ label: "Overdue 4 days", overdue: true });
    expect(dueStatus({ overdueDays: 0, dueOn: "2026-12-12" })).toEqual({ label: "Due 12 Dec 2026", overdue: false });
  });

  it("describes a party", () => {
    expect(partyDetails(party())).toBe("Supplier · Plaza · 0300-1234567");
    expect(partyDetails(party({ isCustomer: true, area: "", phone: "" }))).toBe("Customer and supplier");
  });

  it("reads payment amounts and suggests a direction", () => {
    expect(paymentAmountOf("2,500.5")).toEqual({ ok: true, amount: 250_050 });
    expect(paymentAmountOf("0")).toEqual({ ok: false, problem: "Enter an amount above zero" });
    expect(paymentAmountOf("abc").ok).toBe(false);
    expect([directionFor(-1), directionFor(1), directionFor(0)]).toEqual(["made", "received", "received"]);
  });

  it("checks server settings", () => {
    const settings = normalizeSettings({ endpoint: " https://khata.example.com/v1/ ", projectId: " orderup " });
    expect(settings).toEqual({ endpoint: "https://khata.example.com/v1", projectId: "orderup" });
    expect(isConfigured(settings)).toBe(true);
    expect(isConfigured({ endpoint: "khata.example.com", projectId: "x" })).toBe(false);
  });

  it("sums up sync state", () => {
    expect(syncHeadline({ online: true, syncing: false, pending: 0 })).toBe("Online · up to date");
    expect(syncHeadline({ online: false, syncing: false, pending: 1 })).toBe("Offline · 1 change waiting to sync");
  });
});
