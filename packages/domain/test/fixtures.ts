import { SYSTEM_ACCOUNTS, type PostingContext, type PostingResult, type Purchase, type PurchaseLine, type Sale, type SaleLine, type VoucherLine } from "../src/index.ts";

export const accountId = (key: string): string => `acc_${key}`;

export const context: PostingContext = {
  accounts: Object.fromEntries(SYSTEM_ACCOUNTS.map((key) => [key, accountId(key)])),
  paymentMethodAccounts: { pm_cash: accountId("cash"), pm_bank: accountId("bank"), pm_jazz: accountId("jazzcash"), pm_cheque: accountId("cheques_in_hand") },
  expenseCategoryAccounts: { cat_rent: accountId("rent") },
  postedBy: "staff_1",
  branchId: "branch_1",
};

export const header = { number: "X-T1-00001", date: "2026-03-01", status: "posted" as const };

export const saleLine = (overrides: Partial<SaleLine> = {}): SaleLine => ({
  id: "sl_1",
  saleId: "sale_1",
  itemId: "item_1",
  unitFactor: 1,
  quantity: 2,
  baseQuantity: 2,
  unitPrice: 50_000,
  discountAmount: 0,
  taxAmount: 0,
  lineTotal: 100_000,
  position: 1,
  unitCost: 30_000,
  ...overrides,
});

export const sale = (overrides: Partial<Sale> = {}): Sale => ({
  id: "sale_1",
  ...header,
  number: "S-T1-00042",
  kind: "retail",
  locationId: "loc_shop",
  subtotal: 100_000,
  discountAmount: 0,
  taxAmount: 0,
  total: 100_000,
  paidAmount: 100_000,
  overCreditLimit: false,
  ...overrides,
});

export const purchaseLine = (overrides: Partial<PurchaseLine> = {}): PurchaseLine => ({
  id: "pl_1",
  purchaseId: "pur_1",
  itemId: "item_1",
  unitFactor: 1,
  quantity: 10,
  baseQuantity: 10,
  unitCost: 20_000,
  discountAmount: 0,
  taxAmount: 0,
  lineTotal: 200_000,
  position: 1,
  ...overrides,
});

export const purchase = (overrides: Partial<Purchase> = {}): Purchase => ({
  id: "pur_1",
  ...header,
  number: "P-T1-00012",
  partyId: "supplier_1",
  supplierBillNumber: "4471",
  locationId: "loc_shop",
  subtotal: 200_000,
  discountAmount: 0,
  taxAmount: 0,
  total: 200_000,
  freightAmount: 0,
  paidAmount: 0,
  ...overrides,
});

export interface Entry {
  account: string;
  debit?: number;
  credit?: number;
  partyId?: string;
}

export const entries = (lines: readonly VoucherLine[]): Entry[] =>
  lines.map((line) => ({
    account: line.accountId.replace(/^acc_/, ""),
    ...(line.debit ? { debit: line.debit } : {}),
    ...(line.credit ? { credit: line.credit } : {}),
    ...(line.partyId ? { partyId: line.partyId } : {}),
  }));

export const totals = (result: PostingResult): { debit: number; credit: number } => ({
  debit: result.voucherLines.reduce((total, line) => total + line.debit, 0),
  credit: result.voucherLines.reduce((total, line) => total + line.credit, 0),
});
