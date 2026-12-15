import { column, index, table } from "@orderup/sync";

export const STATEMENT_MARKS = ["matched", "missing_theirs", "missing_ours", "amount_differs"] as const;

export default [
  table({
    name: "statement_checks",
    module: "statements",
    policy: "record",
    columns: [
      column.ref("partyId", "parties", { required: true }),
      column.date("periodFrom", { required: true }),
      column.date("periodTo", { required: true }),
      column.money("claimedBalance", { required: true }),
      column.money("ourBalance", { required: true }),
      column.money("differenceAmount", { required: true }),
      column.enum("status", ["open", "resolved"], { required: true, defaultValue: "open" }),
      column.ref("checkedBy", "staff"),
      column.text("note", { size: 1000 }),
    ],
    indexes: [index("by_party", ["partyId"])],
  }),
  table({
    name: "statement_check_lines",
    module: "statements",
    policy: "record",
    parent: { table: "statement_checks", column: "checkId" },
    columns: [
      column.ref("checkId", "statement_checks", { required: true }),
      column.text("sourceTable", { size: 40 }),
      column.text("sourceId", { size: 36 }),
      column.text("reference", { size: 80 }),
      column.money("ourAmount"),
      column.money("theirAmount"),
      column.enum("mark", STATEMENT_MARKS, { required: true }),
      column.text("note", { size: 500 }),
    ],
    indexes: [index("by_check", ["checkId"])],
  }),
];
