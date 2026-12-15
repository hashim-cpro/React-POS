import type { AccountKind, SystemAccountKey } from "./systemAccounts.ts";

export interface ChartAccount {
  code: string;
  name: string;
  nameUrdu: string;
  kind: AccountKind;
  systemKey: SystemAccountKey | null;
}

const account = (code: string, name: string, nameUrdu: string, kind: AccountKind, systemKey: SystemAccountKey | null = null): ChartAccount => ({
  code,
  name,
  nameUrdu,
  kind,
  systemKey,
});

export const defaultChartOfAccounts = (): ChartAccount[] => [
  account("1000", "Cash in hand", "نقد رقم", "asset", "cash"),
  account("1010", "Bank", "بینک", "asset", "bank"),
  account("1020", "JazzCash", "جاز کیش", "asset", "jazzcash"),
  account("1030", "Easypaisa", "ایزی پیسہ", "asset", "easypaisa"),
  account("1040", "Cheques in hand", "ہاتھ میں موجود چیک", "asset", "cheques_in_hand"),
  account("1100", "Receivables", "قابل وصول رقم", "asset", "receivables"),
  account("1110", "Advances to suppliers", "سپلائرز کو پیشگی ادائیگی", "asset", "supplier_advances"),
  account("1200", "Inventory", "اسٹاک", "asset", "inventory"),
  account("2000", "Payables", "قابل ادائیگی رقم", "liability", "payables"),
  account("2010", "Cheques issued", "جاری کردہ چیک", "liability", "cheques_issued"),
  account("2100", "Sales tax payable", "قابل ادائیگی سیلز ٹیکس", "liability", "sales_tax_payable"),
  account("2200", "Customer advances", "گاہکوں سے پیشگی وصولی", "liability", "customer_advances"),
  account("3000", "Owner capital", "مالک کا سرمایہ", "equity", "owner_capital"),
  account("3010", "Owner drawings", "مالک کی نکاسی", "equity", "owner_drawings"),
  account("3100", "Opening balances", "ابتدائی بیلنس", "equity", "opening_balances"),
  account("4000", "Sales", "فروخت", "income", "sales"),
  account("4100", "Markup income", "مارک اپ آمدنی", "income", "markup_income"),
  account("4200", "Discount received", "موصولہ رعایت", "income", "discount_received"),
  account("4900", "Other income", "دیگر آمدنی", "income", "other_income"),
  account("5000", "Cost of goods sold", "فروخت شدہ مال کی لاگت", "expense", "cost_of_goods_sold"),
  account("5100", "Discount allowed", "دی گئی رعایت", "expense", "discount_allowed"),
  account("5200", "Bad debts", "ڈوبی ہوئی رقم", "expense", "bad_debts"),
  account("5300", "Cash short and over", "نقدی کی کمی بیشی", "expense", "cash_short_over"),
  account("5400", "Stock adjustments", "اسٹاک کی کمی بیشی", "expense", "stock_adjustments"),
  account("5500", "Bank charges", "بینک چارجز", "expense", "bank_charges"),
  account("6000", "Rent", "کرایہ", "expense"),
  account("6010", "Salaries and wages", "تنخواہیں اور اجرت", "expense"),
  account("6020", "Electricity, gas and water", "بجلی، گیس اور پانی", "expense"),
  account("6030", "Transport and freight", "کرایہ باربرداری", "expense"),
  account("6040", "Phone and internet", "فون اور انٹرنیٹ", "expense"),
  account("6050", "Repairs and maintenance", "مرمت اور دیکھ بھال", "expense"),
  account("6090", "General expenses", "متفرق اخراجات", "expense"),
];

export interface DefaultExpenseCategory {
  name: string;
  nameUrdu: string;
  accountCode: string;
}

export const defaultExpenseCategories = (): DefaultExpenseCategory[] =>
  defaultChartOfAccounts()
    .filter((entry) => entry.kind === "expense" && entry.systemKey === null)
    .map(({ name, nameUrdu, code }) => ({ name, nameUrdu, accountCode: code }));
