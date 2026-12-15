export type ValidationResult = { ok: true } | { ok: false; problems: string[] };

export const toResult = (problems: readonly string[]): ValidationResult => (problems.length === 0 ? { ok: true } : { ok: false, problems: [...problems] });
