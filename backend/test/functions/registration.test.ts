import { describe, expect, it } from "vitest";
import { compose } from "@orderup/sync";
import { DOCUMENT_TYPES } from "../../schema/modules/core.ts";
import { defaultSchema } from "../../schema/index.ts";
import { DOCUMENT_PREFIXES, nextDevicePrefix, parseDeviceRequest, seriesFor } from "../../functions/register-device/registration.ts";

describe("device registration", () => {
  it("gives the lowest free prefix", () => {
    expect(nextDevicePrefix([])).toBe("T1");
    expect(nextDevicePrefix(["T1", "T3"])).toBe("T2");
  });

  it("creates a number series for every document type with short valid ids", () => {
    const series = seriesFor("a".repeat(26), "T2");
    expect(series.map((row) => row.documentType).sort()).toEqual([...DOCUMENT_TYPES].sort());
    expect(series.every((row) => row.id.length <= 36 && /^[a-zA-Z0-9_]+$/.test(row.id))).toBe(true);
    expect(series.find((row) => row.documentType === "sales")?.prefix).toBe("S-T2");
  });

  it("covers every document table in the schema", () => {
    const documentTables = compose(defaultSchema).tables.filter((table) => table.policy === "document" && !table.parent).map((table) => table.name);
    expect(Object.keys(DOCUMENT_PREFIXES).sort()).toEqual(documentTables.sort());
  });

  it("rejects malformed requests", () => {
    expect(parseDeviceRequest({ deviceId: "bad id!", name: "Till" })).toBeNull();
    expect(parseDeviceRequest({ deviceId: "abc", name: " " })).toBeNull();
    expect(parseDeviceRequest({ deviceId: "abc", name: " Till 1 " })).toEqual({ deviceId: "abc", name: "Till 1", branchId: null });
  });
});
