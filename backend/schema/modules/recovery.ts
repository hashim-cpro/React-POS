import { column, index, table } from "@orderup/sync";
import { recent } from "../shared.ts";

export default [
  table({
    name: "recovery_promises",
    module: "recovery",
    policy: "record",
    columns: [
      column.ref("partyId", "parties", { required: true }),
      column.date("promisedDate", { required: true }),
      column.money("promisedAmount", { required: true }),
      column.enum("outcome", ["pending", "kept", "partly_kept", "broken"], { required: true, defaultValue: "pending" }),
      column.ref("staffId", "staff"),
      column.text("note", { size: 1000 }),
    ],
    indexes: [index("by_party", ["partyId"]), index("by_date", ["promisedDate"])],
  }),
  table({
    name: "reminders",
    module: "recovery",
    policy: "append",
    scope: recent(180, "sentAt"),
    columns: [
      column.ref("partyId", "parties", { required: true }),
      column.enum("channel", ["whatsapp", "sms", "call", "visit"], { required: true }),
      column.datetime("sentAt", { required: true }),
      column.ref("staffId", "staff"),
      column.money("balanceAtReminder"),
      column.text("note", { size: 1000 }),
    ],
    indexes: [index("by_party", ["partyId"])],
  }),
];
