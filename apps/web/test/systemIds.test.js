import { describe, expect, it } from "vitest";
import { SHOP_LOCATION_ID, systemRows } from "@orderup/backend/seed/system";
import { methodIdForPaidFrom } from "../src/data/expenses/expenses";
import { methodIdFor } from "../src/data/sales/methods";

const idsOf = (table) => systemRows().filter((row) => row.table === table).map((row) => row.id);

describe("ids the web app relies on", () => {
  it("names payment methods that every device seeds", () => {
    const methods = idsOf("payment_methods");
    ["cash", "card", "mobile", "bank", "swap"].forEach((method) => expect(methods).toContain(methodIdFor(method)));
    ["Drawer", "Bank"].forEach((paidFrom) => expect(methods).toContain(methodIdForPaidFrom(paidFrom)));
  });

  it("posts stock to a seeded location", () => {
    expect(idsOf("locations")).toContain(SHOP_LOCATION_ID);
  });
});
