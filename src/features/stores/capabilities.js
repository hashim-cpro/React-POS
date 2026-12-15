import { CAPABILITIES, OWNER_PRESET, effectiveCapabilities } from "../../../backend/functions/gateway/src/policy.js";

export const CAPABILITY_LABELS = {
  store_manage: "Manage the store",
  members_manage: "Manage members and roles",
  devices_manage: "Approve devices",
  audit_view: "See the activity log",
  settings_edit: "Change store settings",
  inventory_view: "See inventory",
  inventory_edit: "Add and edit products",
  stock_adjust: "Adjust stock",
  sales_create: "Make sales and returns",
  sales_view: "See sales history",
  sales_void: "Void sales and payments",
  parties_edit: "Add customers",
  purchases_view: "See purchases",
  purchases_edit: "Record purchases",
  expenses_view: "See expenses",
  expenses_edit: "Record expenses",
  reports_view: "See the dashboard",
};

export { CAPABILITIES, OWNER_PRESET, effectiveCapabilities };

export const presetOptions = (presets) => presets.filter((preset) => preset.key !== OWNER_PRESET).map((preset) => ({ value: preset.key, label: preset.name }));

export const memberCapabilities = (member, presets) =>
  effectiveCapabilities({
    presetPermissions: presets.find((preset) => preset.key === member.preset)?.permissions ?? [],
    grants: member.grants ?? [],
    revokes: member.revokes ?? [],
  });

export const toggled = (list, item) => (list.includes(item) ? list.filter((entry) => entry !== item) : [...list, item]);
