import { column, index, table } from "@orderup/sync";
import { documentHeader, documentIndexes, recent } from "../shared.ts";

export const CHEQUE_STATUSES = ["in_hand", "deposited", "cleared", "bounced", "returned", "cancelled"] as const;

export default [
  table({
    name: "cheques",
    module: "cheques",
    policy: "record",
    columns: [
      column.enum("direction", ["received", "issued"], { required: true }),
      column.ref("partyId", "parties", { required: true }),
      column.text("bankName", { required: true, size: 80 }),
      column.text("chequeNumber", { required: true, size: 30 }),
      column.date("chequeDate", { required: true }),
      column.money("amount", { required: true }),
      column.enum("status", CHEQUE_STATUSES, { required: true, defaultValue: "in_hand" }),
      column.ref("depositAccountId", "accounts"),
    ],
    indexes: [index("by_party", ["partyId"]), index("by_status_date", ["status", "chequeDate"])],
  }),
  table({
    name: "cheque_events",
    module: "cheques",
    policy: "document",
    scope: recent(400),
    columns: [
      ...documentHeader(),
      column.ref("chequeId", "cheques", { required: true }),
      column.enum("event", ["deposited", "cleared", "bounced", "returned", "cancelled"], { required: true }),
      column.ref("accountId", "accounts"),
      column.money("chargeAmount", { required: true, defaultValue: 0 }),
    ],
    indexes: [...documentIndexes(), index("by_cheque", ["chequeId"])],
  }),
];
