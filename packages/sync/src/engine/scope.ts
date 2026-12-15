import type { Table } from "../manifest/index.ts";
import type { PullFilter } from "../remote/types.ts";

const DAY_MS = 86400000;

export const recentCutoff = (table: Table, column: string, days: number, now: string): string => {
  const cutoff = new Date(Date.parse(now) - days * DAY_MS).toISOString();
  return table.columns.find((candidate) => candidate.name === column)?.type === "date" ? cutoff.slice(0, 10) : cutoff;
};

export const scopeFilters = (table: Table, now: string): PullFilter[] => {
  const { scope } = table;
  if (scope.kind === "recent") return [{ kind: "since", column: scope.column, value: recentCutoff(table, scope.column, scope.days, now) }];
  if (scope.kind === "open") return [{ kind: "isNull", column: scope.column }];
  return [];
};

export const matchesFilters = (row: Record<string, unknown>, filters: readonly PullFilter[]): boolean =>
  filters.every((filter) => {
    const value = row[filter.column];
    if (filter.kind === "isNull") return value === null || value === undefined;
    return typeof value === "string" && value >= filter.value;
  });
