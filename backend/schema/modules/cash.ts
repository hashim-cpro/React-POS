import { column, index, table } from "@orderup/sync";
import { documentHeader, documentIndexes, recent } from "../shared.ts";

export default [
  table({
    name: "cash_sessions",
    module: "cash",
    policy: "record",
    columns: [
      column.ref("branchId", "branches"),
      column.ref("staffId", "staff"),
      column.datetime("openedAt", { required: true }),
      column.datetime("closedAt"),
      column.money("openingFloat", { required: true, defaultValue: 0 }),
    ],
    indexes: [index("by_opened", ["openedAt"])],
  }),
  table({
    name: "cash_counts",
    module: "cash",
    policy: "document",
    scope: recent(90),
    columns: [
      ...documentHeader(),
      column.ref("sessionId", "cash_sessions", { required: true }),
      column.money("expectedAmount", { required: true }),
      column.money("countedAmount", { required: true }),
      column.money("differenceAmount", { required: true }),
    ],
    indexes: documentIndexes(),
  }),
  table({
    name: "cash_movements",
    module: "cash",
    policy: "document",
    scope: recent(90),
    columns: [
      ...documentHeader(),
      column.ref("sessionId", "cash_sessions"),
      column.enum("direction", ["in", "out"], { required: true }),
      column.money("amount", { required: true }),
      column.ref("accountId", "accounts", { required: true }),
    ],
    indexes: documentIndexes(),
  }),
];
