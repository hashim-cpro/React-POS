import type { SqlValue } from "./types.ts";

export const toSqlValue = (value: unknown): SqlValue => {
  if (value === undefined || value === null) return null;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "number" || typeof value === "string") return value;
  if (typeof value === "bigint") return Number(value);
  throw new Error(`Cannot store a value of type ${typeof value}`);
};

export const toSqlValues = (params: readonly unknown[] = []): SqlValue[] => params.map(toSqlValue);
