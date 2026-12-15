export interface DeviceRequest {
  deviceId: string;
  name: string;
  branchId: string | null;
}

export interface SeriesRow {
  id: string;
  seriesDeviceId: string;
  documentType: string;
  prefix: string;
  nextNumber: number;
}

export const DOCUMENT_PREFIXES: Readonly<Record<string, string>> = {
  sales: "S",
  sale_returns: "SR",
  purchases: "P",
  purchase_returns: "PR",
  payments: "PAY",
  expenses: "E",
  journal_entries: "J",
  opening_balances: "OB",
  stock_adjustments: "ADJ",
  stock_counts: "CNT",
  transfers: "TR",
  cheque_events: "CHQ",
  instalment_plans: "IP",
  cash_counts: "CC",
  cash_movements: "CM",
  reversals: "REV",
};

const DEVICE_ID = /^[a-zA-Z0-9]{1,26}$/;

export const parseDeviceRequest = (body: unknown): DeviceRequest | null => {
  if (typeof body !== "object" || body === null) return null;
  const deviceId: unknown = Reflect.get(body, "deviceId");
  const name: unknown = Reflect.get(body, "name");
  const branchId: unknown = Reflect.get(body, "branchId");
  if (typeof deviceId !== "string" || !DEVICE_ID.test(deviceId)) return null;
  if (typeof name !== "string" || !name.trim()) return null;
  return { deviceId, name: name.trim().slice(0, 80), branchId: typeof branchId === "string" ? branchId : null };
};

export const nextDevicePrefix = (taken: readonly string[]): string => {
  const numbers = new Set(taken.map((prefix) => Number(prefix.replace(/^T/, ""))));
  let candidate = 1;
  while (numbers.has(candidate)) candidate += 1;
  return `T${candidate}`;
};

export const seriesFor = (deviceId: string, devicePrefix: string): SeriesRow[] =>
  Object.entries(DOCUMENT_PREFIXES).map(([documentType, prefix], position) => ({
    id: `${deviceId}_n${position}`,
    seriesDeviceId: deviceId,
    documentType,
    prefix: `${prefix}-${devicePrefix}`,
    nextNumber: 1,
  }));
