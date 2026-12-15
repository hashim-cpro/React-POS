import type { Row } from "@orderup/sync";

type Cell = Row[string] | undefined;

export const textOf = (value: Cell): string => (typeof value === "string" ? value : "");

export const numberOf = (value: Cell): number => (typeof value === "number" ? value : 0);

export const flagOf = (value: Cell): boolean => value === true || value === 1;
