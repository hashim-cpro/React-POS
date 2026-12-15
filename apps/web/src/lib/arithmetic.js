import { compileFormula, evaluateFormula } from "./formula";

const NO_FIELDS = [];

export default function evaluateArithmetic(text) {
  const source = String(text ?? "").trim();
  if (!source) return null;
  const compiled = compileFormula(source, NO_FIELDS);
  const value = evaluateFormula(compiled, () => null);
  return value === null ? null : Math.round(value * 1000) / 1000;
}
