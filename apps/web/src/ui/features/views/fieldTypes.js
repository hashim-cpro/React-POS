export const FIELD_TYPES = [
  { id: "text", label: "Text", glyph: "Aa" },
  { id: "number", label: "Number", glyph: "#" },
  { id: "money", label: "Money", glyph: "$" },
  { id: "date", label: "Date", glyph: "31" },
  { id: "select", label: "Select", glyph: "▾" },
  { id: "tags", label: "Tags", glyph: "◇" },
  { id: "checkbox", label: "Checkbox", glyph: "✓" },
  { id: "formula", label: "Formula", glyph: "ƒx" },
  { id: "link", label: "Link", glyph: "↗" },
];

const EXTRA_GLYPHS = { percent: "%" };

export const fieldGlyph = (field) => FIELD_TYPES.find((type) => type.id === field.type)?.glyph ?? EXTRA_GLYPHS[field.type] ?? "Aa";

export const FORMULA_FORMATS = [
  { value: "money", label: "Money · 2 decimals" },
  { value: "number", label: "Number" },
  { value: "percent", label: "Percent" },
];

export const LINK_TARGETS = [
  { value: "supplier", label: "Supplier" },
  { value: "customer", label: "Customer" },
  { value: "product", label: "Product" },
];

const NUMERIC_TYPES = ["number", "money", "percent", "formula"];

export const isNumericField = (field) => NUMERIC_TYPES.includes(field.type);

export const isSearchableField = (field) => field.searchable ?? !isNumericField(field);

export const fieldFormat = (field) => (field.type === "formula" ? field.format ?? "number" : field.type);
