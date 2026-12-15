import { describe, expect, it } from "vitest";
import { callLink, internationalNumber, whatsappLink } from "../src/lib/deepLinks.ts";

describe("deep links", () => {
  it("turns local Pakistani numbers into international ones", () => {
    expect(internationalNumber("0300-1234567")).toBe("923001234567");
    expect(internationalNumber("+92 300 1234567")).toBe("923001234567");
    expect(internationalNumber("0092 300 1234567")).toBe("923001234567");
    expect(internationalNumber("3001234567")).toBe("923001234567");
    expect(internationalNumber("+44 20 7946 0000")).toBe("442079460000");
  });

  it("builds call and WhatsApp links, or none without a number", () => {
    expect(callLink("0300 1234567")).toBe("tel:+923001234567");
    expect(whatsappLink("0300 1234567", "Balance due: Rs 5.00")).toBe("https://wa.me/923001234567?text=Balance%20due%3A%20Rs%205.00");
    expect(callLink("")).toBeNull();
    expect(whatsappLink("n/a", "hi")).toBeNull();
  });
});
