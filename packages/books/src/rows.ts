import type { Row } from "@orderup/sync";

export const text = (value: Row[string] | undefined): string => (typeof value === "string" ? value : "");

export const optionalText = (value: Row[string] | undefined): string | null => (typeof value === "string" && value !== "" ? value : null);

export const amount = (value: Row[string] | undefined): number => (typeof value === "number" ? value : 0);

export const placeholders = (values: readonly unknown[]): string => values.map(() => "?").join(", ");
