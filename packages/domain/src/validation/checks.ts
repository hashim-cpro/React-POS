import { isIsoDate } from "../dates.ts";
import { isValidDocumentId } from "../ids.ts";
import { isPaisa } from "../money/paisa.ts";
import { isValidQuantity } from "../money/quantity.ts";
import type { DocumentHeader, Optional } from "../types/rows.ts";

export const check = (condition: boolean, problem: string): string[] => (condition ? [] : [problem]);

export const requiredText = (label: string, value: Optional<string> | undefined): string[] => check(typeof value === "string" && value.trim() !== "", `${label} is required`);

export const wholePaisa = (label: string, value: number): string[] => check(isPaisa(value), `${label} must be a whole number of paisa, got ${String(value)}`);

export const atLeastZero = (label: string, value: number): string[] => {
  const problems = wholePaisa(label, value);
  return problems.length > 0 ? problems : check(value >= 0, `${label} cannot be negative`);
};

export const moreThanZero = (label: string, value: number): string[] => {
  const problems = wholePaisa(label, value);
  return problems.length > 0 ? problems : check(value > 0, `${label} must be more than zero`);
};

export const validQuantity = (label: string, value: number): string[] => check(isValidQuantity(value), `${label} must be a whole number of base units`);

export const positiveQuantity = (label: string, value: number): string[] => {
  const problems = validQuantity(label, value);
  return problems.length > 0 ? problems : check(value > 0, `${label} must be more than zero`);
};

export const optionalDate = (label: string, value: Optional<string> | undefined): string[] =>
  value === null || value === undefined ? [] : check(isIsoDate(value), `${label} must be a YYYY-MM-DD date`);

export const optionalDays = (label: string, value: Optional<number> | undefined): string[] =>
  value === null || value === undefined ? [] : check(Number.isSafeInteger(value) && value >= 0, `${label} must be a whole number of days`);

export const headerProblems = (header: DocumentHeader): string[] => [
  ...check(isValidDocumentId(header.id), `document id "${header.id}" must be 1 to 26 letters, digits or underscores`),
  ...requiredText("number", header.number),
  ...check(isIsoDate(header.date), "date must be a YYYY-MM-DD date"),
];

export const nonEmpty = (label: string, rows: readonly unknown[]): string[] => check(rows.length > 0, `${label} must have at least one line`);

export const belongsTo = <R>(label: string, rows: readonly R[], parentOf: (row: R) => string, parentId: string): string[] =>
  rows.flatMap((row, index) => check(parentOf(row) === parentId, `${label} ${index + 1} does not belong to this document`));
