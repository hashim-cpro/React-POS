export const DATABASE_ID = "pos";

export const CAPABILITIES = [
  "store_manage",
  "members_manage",
  "devices_manage",
  "audit_view",
  "settings_edit",
  "inventory_view",
  "inventory_edit",
  "stock_adjust",
  "sales_create",
  "sales_view",
  "sales_void",
  "parties_edit",
  "purchases_view",
  "purchases_edit",
  "expenses_view",
  "expenses_edit",
  "reports_view",
];

export const OWNER_PRESET = "owner";

export const DEFAULT_PRESETS = [
  { key: OWNER_PRESET, name: "Owner", rank: 0, permissions: CAPABILITIES },
  {
    key: "manager",
    name: "Manager",
    rank: 1,
    permissions: CAPABILITIES.filter((capability) => capability !== "store_manage"),
  },
  {
    key: "sales",
    name: "Sales",
    rank: 2,
    permissions: ["inventory_view", "sales_create", "sales_view", "parties_edit"],
  },
  {
    key: "employee",
    name: "Employee",
    rank: 3,
    permissions: ["inventory_view", "stock_adjust", "purchases_view", "purchases_edit"],
  },
];

export const TABLE_POLICIES = {
  store_config: { read: null, write: "settings_edit", create: "settings_edit" },
  products: { read: null, write: "inventory_edit", create: "inventory_edit" },
  stock_moves: { read: "inventory_view", write: "stock_adjust", create: "stock_adjust", immutable: true },
  parties: { read: null, write: "parties_edit", create: "parties_edit" },
  sales: { read: "sales_view", write: "sales_void", create: "sales_create" },
  purchases: { read: "purchases_view", write: "purchases_edit", create: "purchases_edit" },
  expenses: { read: "expenses_view", write: "expenses_edit", create: "expenses_edit" },
  drafts: { read: null, write: null, create: null },
};

const teamRole = (storeId, capability) => (capability ? `team:${storeId}/${capability}` : `team:${storeId}`);

const permission = (action, role) => `${action}("${role}")`;

export const initialPermissions = (tableId, storeId) => [
  permission("read", teamRole(storeId, TABLE_POLICIES[tableId].read)),
];

export const rowPermissions = (tableId, storeId) => {
  const policy = TABLE_POLICIES[tableId];
  const writer = teamRole(storeId, policy.write);
  return [
    permission("read", teamRole(storeId, policy.read)),
    ...(policy.immutable ? [] : [permission("update", writer)]),
    permission("delete", writer),
  ];
};

export const serverPermissions = (storeId, capability) => [permission("read", teamRole(storeId, capability))];

export const effectiveCapabilities = ({ presetPermissions, grants = [], revokes = [] }) =>
  CAPABILITIES.filter(
    (capability) => (presetPermissions.includes(capability) || grants.includes(capability)) && !revokes.includes(capability)
  );
