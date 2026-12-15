import { defaultChartOfAccounts, defaultExpenseCategories, defaultPaymentMethods } from "@orderup/domain";
import { seedTable, type SeedRow } from "./rows.ts";

export const BRANCH_ID = "branch-main";
export const SHOP_LOCATION_ID = "location-shop";
export const WAREHOUSE_LOCATION_ID = "location-godown";
export const PIECE_UNIT_ID = "unit-pcs";
export const SET_UNIT_ID = "unit-set";
export const LITRE_UNIT_ID = "unit-ltr";
export const GST_TAX_ID = "tax-gst-18";

export const accountId = (code: string): string => `account-${code}`;

export const expenseCategoryId = (code: string): string => `expense-${code}`;

const methodId = (name: string): string => `method-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

const settings = seedTable("business_settings");
const branches = seedTable("branches");
const devices = seedTable("devices");
const locations = seedTable("locations");
const units = seedTable("units");
const taxRates = seedTable("tax_rates");
const accounts = seedTable("accounts");
const paymentMethods = seedTable("payment_methods");
const expenseCategories = seedTable("expense_categories");

const chartOfAccounts = defaultChartOfAccounts();

const accountForSystemKey = (systemKey: string): string => {
  const account = chartOfAccounts.find((entry) => entry.systemKey === systemKey);
  if (!account) throw new Error(`No account in the chart has system key ${systemKey}`);
  return accountId(account.code);
};

export const systemRows = (): SeedRow[] => [
  branches(BRANCH_ID, { name: "Main shop", nameUrdu: "مین دکان" }),
  locations(SHOP_LOCATION_ID, { name: "Shop floor", branchId: BRANCH_ID, kind: "shop" }),
  units(PIECE_UNIT_ID, { name: "Piece", nameUrdu: "عدد", symbol: "pcs" }),
  taxRates("tax-exempt", { name: "Exempt", basisPoints: 0, kind: "sales", inclusive: false }),
  ...chartOfAccounts.map((account) =>
    accounts(accountId(account.code), {
      code: account.code,
      name: account.name,
      nameUrdu: account.nameUrdu,
      kind: account.kind,
      systemKey: account.systemKey,
    }),
  ),
  ...defaultPaymentMethods().map((method, position) =>
    paymentMethods(methodId(method.name), {
      name: method.name,
      kind: method.kind,
      accountId: accountForSystemKey(method.systemKey),
      position,
    }),
  ),
  ...defaultExpenseCategories().map((category) =>
    expenseCategories(expenseCategoryId(category.accountCode), { name: category.name, nameUrdu: category.nameUrdu, accountId: accountId(category.accountCode) }),
  ),
];

const withoutSystemDuplicates = (rows: SeedRow[]): SeedRow[] => {
  const system = new Set(systemRows().map((row) => `${row.table}:${row.id}`));
  return rows.filter((row) => !system.has(`${row.table}:${row.id}`));
};

export const foundationRows = (): SeedRow[] => [...withoutSystemDuplicates(identityRows()), ...systemRows()];

const identityRows = (): SeedRow[] => [
  settings("settings", {
    name: "Bismillah Auto Parts",
    nameUrdu: "بسم اللہ آٹو پارٹس",
    phone: "+92 42 3765 1100",
    address: "Shop 14, Mcleod Road, Lahore",
    ntn: "1234567-8",
    currency: "PKR",
    defaultTermsDays: 30,
    receiptFooter: "Thank you for your business",
  }),
  branches(BRANCH_ID, { name: "Main shop", nameUrdu: "مین دکان", code: "LHR", phone: "+92 42 3765 1100", address: "Mcleod Road, Lahore" }),
  devices("device-counter-1", { name: "Counter 1", branchId: BRANCH_ID, numberPrefix: "T1" }),
  locations(SHOP_LOCATION_ID, { name: "Shop floor", branchId: BRANCH_ID, kind: "shop" }),
  locations(WAREHOUSE_LOCATION_ID, { name: "Godown", branchId: BRANCH_ID, kind: "warehouse" }),
  units(PIECE_UNIT_ID, { name: "Piece", nameUrdu: "عدد", symbol: "pcs" }),
  units(SET_UNIT_ID, { name: "Set", nameUrdu: "سیٹ", symbol: "set" }),
  units(LITRE_UNIT_ID, { name: "Litre", nameUrdu: "لیٹر", symbol: "L" }),
  taxRates(GST_TAX_ID, { name: "GST 18%", basisPoints: 1800, kind: "sales", inclusive: false }),
  taxRates("tax-exempt", { name: "Exempt", basisPoints: 0, kind: "sales", inclusive: false }),
  taxRates("tax-wht-1", { name: "Withholding 1%", basisPoints: 100, kind: "withholding", inclusive: false }),
  ...chartOfAccounts.map((account) =>
    accounts(accountId(account.code), {
      code: account.code,
      name: account.name,
      nameUrdu: account.nameUrdu,
      kind: account.kind,
      systemKey: account.systemKey,
    }),
  ),
  ...defaultPaymentMethods().map((method, position) =>
    paymentMethods(methodId(method.name), {
      name: method.name,
      kind: method.kind,
      accountId: accountForSystemKey(method.systemKey),
      position,
    }),
  ),
];
