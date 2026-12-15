import type { Column } from "@orderup/sync";
import type { AppwriteColumn } from "./appwriteTypes.ts";
import { DATE_SIZE, SAFE_INTEGER_RANGE } from "./project.ts";

export const ROW_ID_COLUMN = "id";

const requireSize = (column: Column): number => {
  if (column.size === undefined) throw new Error(`${column.name}: text columns need a size`);
  return column.size;
};

const common = (column: Column) => ({
  required: column.required && column.defaultValue === undefined,
  array: false as const,
});

const fallback = (column: Column) => ({ default: column.defaultValue ?? null });

const varchar = (column: Column, size: number): AppwriteColumn => ({
  key: column.name,
  type: "varchar",
  ...common(column),
  size,
  ...fallback(column),
});

export const toAppwriteColumn = (column: Column): AppwriteColumn => {
  switch (column.type) {
    case "text":
    case "ref":
      return varchar(column, requireSize(column));
    case "date":
      return varchar(column, DATE_SIZE);
    case "datetime":
      return { key: column.name, type: "datetime", ...common(column), ...fallback(column) };
    case "boolean":
      return { key: column.name, type: "boolean", ...common(column), ...fallback(column) };
    case "integer":
      return { key: column.name, type: "integer", ...common(column), ...fallback(column) };
    case "money":
    case "quantity":
      return { key: column.name, type: "integer", ...common(column), ...fallback(column), ...SAFE_INTEGER_RANGE };
    case "enum":
      return {
        key: column.name,
        type: "string",
        ...common(column),
        ...fallback(column),
        format: "enum",
        elements: [...(column.values ?? [])],
      };
  }
};

export const toAppwriteColumns = (columns: readonly Column[]): AppwriteColumn[] =>
  columns.filter((column) => column.name !== ROW_ID_COLUMN).map(toAppwriteColumn);
