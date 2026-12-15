import { describe, expect, it } from "vitest";
import { DOCUMENT_TYPES } from "@orderup/domain";
import { compose } from "@orderup/sync";
import { defaultSchema } from "../../../backend/schema/index.ts";
import { seriesId } from "../src/index.ts";

describe("number series", () => {
  it("covers every document table in the schema with the domain's document types", () => {
    const documentTables = compose(defaultSchema).tables.filter((table) => table.policy === "document" && !table.parent).map((table) => table.name);
    expect([...DOCUMENT_TYPES].sort()).toEqual(documentTables.sort());
  });

  it("gives every device and document type a short valid id", () => {
    expect(DOCUMENT_TYPES.map((type) => seriesId("a".repeat(26), type)).every((id) => id.length <= 36 && /^[A-Za-z0-9_]+$/.test(id))).toBe(true);
  });
});
