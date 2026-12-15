import { CUSTOM_FIELDS_TABLE } from "../../../engine";
import { tokenizeFormula } from "../../../lib/formula";

export { CUSTOM_FIELDS_TABLE };
export const CUSTOM_FIELD_OPTIONS_TABLE = "custom_field_options";
export const FIELD_NAMES_TABLE = "field_names";

const DEFAULT_DECIMALS = 2;
const OPTION_TYPES = ["select", "tags"];
const FIELD_TOKEN = /^\[(.+)\]$/;

const formulaToText = (tokens) => tokens.map((token) => (token.type === "field" ? `[${token.id}]` : token.text)).join(" ");

const formulaFromText = (text) =>
  text
    .split(" ")
    .filter(Boolean)
    .flatMap((part) => {
      const fieldId = part.match(FIELD_TOKEN)?.[1];
      return fieldId ? [{ type: "field", id: fieldId }] : tokenizeFormula(part, []).map((token) => ({ type: token.type, text: token.text }));
    });

export const fieldToRow = (field, position) => ({
  id: field.id,
  tableName: field.page,
  name: field.name,
  type: field.type,
  decimals: field.decimals ?? DEFAULT_DECIMALS,
  formula: field.formula ? formulaToText(field.formula) : null,
  formulaFormat: field.format ?? null,
  linkTable: field.target ?? null,
  position,
  createdAt: field.createdAt,
  deletedAt: field.deletedAt ?? null,
});

export const rowToField = (row, options) => ({
  id: row.id,
  page: row.tableName,
  name: row.name,
  type: row.type,
  decimals: row.decimals,
  ...(row.type === "formula" && { formula: formulaFromText(row.formula ?? ""), format: row.formulaFormat ?? undefined }),
  ...(OPTION_TYPES.includes(row.type) && { options }),
  ...(row.type === "link" && { target: row.linkTable ?? undefined }),
  createdAt: row.createdAt,
  ...(row.deletedAt && { deletedAt: row.deletedAt }),
});
