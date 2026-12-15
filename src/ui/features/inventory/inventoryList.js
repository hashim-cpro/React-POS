import { grossMargin } from "../../../lib/pricing";
import { minStockLevel } from "./stock";

export const SLOW_MOVER_DAYS = 60;
const WARN_DAYS_LEFT = 7;
export const THIN_MARGIN = 20;

const stockTone = (value, product) => {
  if (value <= 0) return "danger";
  return value <= minStockLevel(product) ? "warning" : undefined;
};

const daysLeftTone = (value) => {
  if (value === 0) return "danger";
  return value !== null && value <= WARN_DAYS_LEFT ? "warning" : undefined;
};

export const daysLeft = (product, context) => {
  if (product.quantity <= 0) return 0;
  const rate = context.dailyRate?.[product.id];
  return rate ? Math.floor(product.quantity / rate) : null;
};

export const LOW_STOCK_FILTERS = [
  { field: "stock", op: "lte", value: { field: "reorderLevel" } },
  { field: "stock", op: "gt", value: 0 },
];

export const OUT_OF_STOCK_FILTERS = [{ field: "stock", op: "lte", value: 0 }];

const TABLE_COLUMNS = [
  { field: "product", pinned: true, width: 300 },
  { field: "sku" },
  { field: "category" },
  { field: "stock", total: "sum" },
  { field: "daysLeft" },
  { field: "cost" },
  { field: "price" },
  { field: "margin", total: "average" },
  { field: "sold30", total: "sum" },
];

const tableView = (id, name, extra) => ({
  id,
  name,
  layout: "table",
  shared: true,
  locked: false,
  rows: "compact",
  columns: TABLE_COLUMNS,
  filters: [],
  sort: [{ field: "stock", dir: "asc" }],
  group: null,
  ...extra,
});

export const inventoryList = {
  page: "inventory",
  label: "Inventory",
  path: "/inventory",
  noun: { one: "product", many: "products" },
  keyField: "product",
  searchPlaceholder: "Search name, SKU or barcode",
  filterChips: ["category", "supplier", "price"],
  fields: [
    { id: "product", name: "Product", type: "text", width: 300, get: (product) => product.name },
    { id: "sku", name: "SKU", type: "text", width: 128, display: "code", get: (product) => product.sku },
    { id: "category", name: "Category", type: "select", width: 128, get: (product) => product.category },
    { id: "stock", name: "Stock", type: "number", width: 112, display: "meter", get: (product) => product.quantity, tone: stockTone, meterTarget: (product) => minStockLevel(product) * 3 },
    {
      id: "daysLeft",
      name: "Days left",
      type: "number",
      width: 96,
      get: daysLeft,
      tone: daysLeftTone,
      formatValue: (value) => (value === 0 ? "Out" : `${value} d`),
    },
    { id: "cost", name: "Cost", type: "money", width: 96, get: (product) => product.purchaseRate },
    { id: "price", name: "Price", type: "money", width: 96, get: (product) => product.retailPrice },
    {
      id: "margin",
      name: "Margin",
      type: "percent",
      width: 88,
      get: (product) => (product.retailPrice ? grossMargin(product.retailPrice, product.purchaseRate) : null),
      tone: (value) => (value !== null && value < THIN_MARGIN ? "warning" : undefined),
    },
    { id: "sold30", name: "Sold 30d", type: "number", width: 88, get: (product, context) => context.sold30?.[product.id] ?? 0 },
    { id: "wholesale", name: "Wholesale price", type: "money", width: 120, get: (product) => product.wholesalePrice },
    { id: "barcode", name: "Barcode", type: "text", width: 140, display: "code", get: (product) => product.barcode || null },
    { id: "supplier", name: "Supplier", type: "select", width: 140, get: (product, context) => context.supplier?.[product.id] ?? null },
    { id: "lastSold", name: "Last sold", type: "date", width: 104, get: (product, context) => context.lastSold?.[product.id] ?? null },
    { id: "reorderLevel", name: "Reorder level", type: "number", width: 104, get: minStockLevel },
    { id: "location", name: "Location", type: "text", width: 120, get: (product) => product.location || null },
  ],
  phone: { figure: "price", meta: ["sku", "category"], status: "stock" },
  views: [
    tableView("inventory-all", "All products"),
    tableView("inventory-low", "Low stock", {
      countTone: "warning",
      filters: LOW_STOCK_FILTERS,
      sort: [{ field: "daysLeft", dir: "asc" }],
    }),
    tableView("inventory-out", "Out of stock", { countTone: "danger", filters: OUT_OF_STOCK_FILTERS }),
    tableView("inventory-shelf", "Shelf", { layout: "grid", showCount: false, sort: [{ field: "product", dir: "asc" }] }),
    tableView("inventory-suppliers", "By supplier", { layout: "board", showCount: false, board: { field: "supplier" } }),
  ],
};
