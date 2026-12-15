const MONEY_INPUT = /^(-)?(?:rs\.?|pkr)?\s*(-)?(\d{1,3}(?:,\d{3})+|\d+)?(?:\.(\d*))?$/i;

export type MoneyParseResult = { ok: true; paisa: number } | { ok: false; problem: string };

export const parseMoney = (input: string): MoneyParseResult => {
  const text = input.trim();
  const match = MONEY_INPUT.exec(text);
  const whole = match?.[3];
  const fraction = match?.[4] ?? "";
  if (!match || (whole === undefined && fraction === "") || (match[1] && match[2])) {
    return { ok: false, problem: `"${input}" is not an amount` };
  }
  if (fraction.length > 2) return { ok: false, problem: `"${input}" has more than two decimal places` };
  const paisa = Number((whole ?? "0").replace(/,/g, "")) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(paisa)) return { ok: false, problem: `"${input}" is too large` };
  return { ok: true, paisa: match[1] || match[2] ? -paisa : paisa };
};
