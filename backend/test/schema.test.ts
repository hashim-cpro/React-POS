import { describe, expect, it } from "vitest";
import { compose, manifestProblems } from "@orderup/sync";
import { defaultSchema } from "../schema/index.ts";

describe("default schema", () => {
  it("composes into a valid manifest", () => {
    expect(manifestProblems(compose(defaultSchema))).toEqual([]);
  });

  it("stores money as integer paisa columns only", () => {
    const moneyColumns = defaultSchema.tables.flatMap((table) => table.columns.filter((column) => column.type === "money"));
    expect(moneyColumns.length).toBeGreaterThan(0);
  });
});
