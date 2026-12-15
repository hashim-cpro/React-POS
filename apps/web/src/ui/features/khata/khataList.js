import { balanceLabel, owedByUs, owedToUs, partyKind } from "./khataBalance";

const COLUMNS = [
  { field: "name", pinned: true, width: 220 },
  { field: "kind" },
  { field: "phone" },
  { field: "youOwe", total: "sum" },
  { field: "owesYou", total: "sum" },
];

const khataView = (id, name, extra) => ({
  id,
  name,
  layout: "table",
  shared: true,
  locked: false,
  rows: "compact",
  columns: COLUMNS,
  filters: [],
  sort: [{ field: "name", dir: "asc" }],
  group: null,
  ...extra,
});

const owedTone = (value) => (value > 0 ? "warning" : undefined);

export const khataList = {
  page: "khata",
  label: "Khata",
  path: "/khata",
  noun: { one: "party", many: "parties" },
  keyField: "name",
  searchPlaceholder: "Name or phone",
  filterChips: ["kind"],
  fields: [
    { id: "name", name: "Name", type: "text", width: 220, searchable: true, get: (party) => party.name },
    { id: "kind", name: "Kind", type: "select", width: 104, get: partyKind },
    { id: "phone", name: "Phone", type: "text", width: 132, display: "code", searchable: true, get: (party) => party.phone || null },
    { id: "status", name: "Status", type: "select", width: 104, get: (party) => balanceLabel(party.balance) },
    { id: "youOwe", name: "You owe", type: "money", width: 120, tone: owedTone, get: (party) => owedByUs(party.balance) },
    { id: "owesYou", name: "Owes you", type: "money", width: 120, tone: owedTone, get: (party) => owedToUs(party.balance) },
    { id: "termsDays", name: "Terms (days)", type: "number", width: 104, get: (party) => party.termsDays || null },
  ],
  phone: { figure: "youOwe", meta: ["kind", "phone"], status: "status" },
  views: [
    khataView("khata-suppliers", "Suppliers", { filters: [{ field: "kind", op: "in", value: ["Supplier", "Both"] }], sort: [{ field: "youOwe", dir: "desc" }] }),
    khataView("khata-customers", "Customers", { filters: [{ field: "kind", op: "in", value: ["Customer", "Both"] }], sort: [{ field: "owesYou", dir: "desc" }] }),
    khataView("khata-all", "Everyone"),
  ],
};
