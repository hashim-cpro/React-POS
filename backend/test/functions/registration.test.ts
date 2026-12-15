import { describe, expect, it } from "vitest";
import { nextDevicePrefix, parseDeviceRequest } from "../../functions/register-device/registration.ts";

describe("device registration", () => {
  it("gives the lowest free prefix", () => {
    expect(nextDevicePrefix([])).toBe("T1");
    expect(nextDevicePrefix(["T1", "T3"])).toBe("T2");
  });

  it("rejects malformed requests", () => {
    expect(parseDeviceRequest({ deviceId: "bad id!", name: "Till" })).toBeNull();
    expect(parseDeviceRequest({ deviceId: "abc", name: " " })).toBeNull();
    expect(parseDeviceRequest({ deviceId: "abc", name: " Till 1 " })).toEqual({ deviceId: "abc", name: "Till 1", branchId: null });
  });
});
