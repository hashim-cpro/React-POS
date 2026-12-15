import { compileFormula, evaluateFormula } from "../../../lib/formula";
import { isEmptyValue } from "../../../lib/totals";
import { formulaSource } from "./fields";

export const compileDraftFormula = (tokens, draft, fields, fieldsById) =>
  compileFormula([formulaSource(tokens, fieldsById), draft].filter(Boolean).join(" "), fields);

const countOf = (count, noun) => `${count.toLocaleString("en-US")} ${count === 1 ? noun.one : noun.many}`;

export const checkFormula = (compiled, rows, read, noun, fieldsById) => {
  if (compiled.error) return { ok: false, message: compiled.error };
  const missing = new Map();
  let failed = 0;
  rows.forEach((row) => {
    if (evaluateFormula(compiled, (id) => read(row, id)) !== null) return;
    failed += 1;
    const empty = compiled.fieldIds.find((id) => isEmptyValue(read(row, id)));
    if (empty) missing.set(empty, (missing.get(empty) ?? 0) + 1);
  });
  if (!failed) return { ok: true, message: `Works on all ${countOf(rows.length, noun)}` };
  const explained = [...missing.values()].reduce((total, count) => total + count, 0);
  const reasons = [...missing.entries()].map(([id, count]) => `${countOf(count, noun)} ${count === 1 ? "has" : "have"} no ${fieldsById[id]?.name.toLowerCase()}`);
  if (failed > explained) reasons.push(`${countOf(failed - explained, noun)} divide by zero`);
  return { ok: false, message: reasons.join(", ") };
};

export const previewValue = (compiled, row, read) => evaluateFormula(compiled, (id) => read(row, id));
