import { navigationKey } from "../../features/settings/navigationSlice";

export const NAVIGATION_TABLE = "navigation_items";

export const navigationRowKey = (row) => navigationKey({ kind: row.kind, id: row.targetId });
