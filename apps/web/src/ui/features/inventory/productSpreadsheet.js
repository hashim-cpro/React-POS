import { downloadSheet, readSheet } from "../../../lib/spreadsheet";

const HEADER_ALIASES = {
  Product: "name",
  SKU: "sku",
  Category: "category",
  Stock: "quantity",
  Cost: "purchase",
  Price: "retailPrice",
  "Wholesale price": "wholesalePrice",
  "Reorder level": "minStockLevel",
  Location: "location",
  Barcode: "barcode",
};

const CUSTOM_VALUE = {
  number: Number,
  money: Number,
  checkbox: (value) => value === true || /^(yes|true|1)$/i.test(String(value)),
  tags: (value) => String(value).split(",").map((tag) => tag.trim()).filter(Boolean),
};

const withAliases = (row) => Object.fromEntries(Object.entries(row).map(([key, value]) => [HEADER_ALIASES[key] ?? key, value]));

const customValues = (row, customFields) =>
  Object.fromEntries(
    customFields
      .filter((field) => field.type !== "formula" && row[field.name] !== undefined && row[field.name] !== "")
      .map((field) => [field.id, (CUSTOM_VALUE[field.type] ?? String)(row[field.name])])
  );

const REQUIRED_COLUMNS = ["name", "category", "quantity", "sku", "purchase", "retailPrice", "wholesalePrice"];

const TEMPLATE_ROW = {
  name: "Cats",
  description: "meow",
  category: "animals",
  quantity: 100,
  minStockLevel: 5,
  location: "basement",
  sku: "SKU123",
  purchase: 20,
  retailPrice: 59.99,
  wholesalePrice: 39.99,
  image: "https://example.com/image.jpg",
};


const toNumber = (value, field) => {
  const number = Number(value);
  if (Number.isNaN(number) || number < 0) throw new Error(`Invalid ${field} value`);
  return number;
};

const fromRow = (row) => {
  const missing = REQUIRED_COLUMNS.filter((column) => row[column] === undefined || row[column] === "");
  if (missing.length) throw new Error(`Missing required fields: ${missing.join(", ")}`);
  return {
    name: String(row.name),
    description: String(row.description ?? ""),
    category: String(row.category),
    location: String(row.location ?? ""),
    sku: String(row.sku),
    barcode: String(row.barcode ?? ""),
    image: String(row.image ?? ""),
    quantity: Math.floor(toNumber(row.quantity, "quantity")),
    minStockLevel: Math.floor(Number(row.minStockLevel)) || 5,
    purchaseRate: toNumber(row.purchase, "purchase"),
    retailPrice: toNumber(row.retailPrice, "retailPrice"),
    wholesalePrice: toNumber(row.wholesalePrice, "wholesalePrice"),
  };
};

export const downloadProductTemplate = () =>
  downloadSheet([TEMPLATE_ROW], { sheet: "Template", file: "inventory_template.xlsx" });

export const parseProductFile = async (file, customFields = []) => {
  const rows = await readSheet(file);
  return rows.reduce(
    (result, sheetRow, index) => {
      try {
        const row = withAliases(sheetRow);
        result.products.push({ ...fromRow(row), custom: customValues(sheetRow, customFields) });
      } catch (error) {
        result.errors.push(`Row ${index + 2}: ${error.message}`);
      }
      return result;
    },
    { products: [], errors: [] }
  );
};
