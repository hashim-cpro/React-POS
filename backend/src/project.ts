export const PROJECT = {
  id: "orderup",
  name: "OrderUp",
  endpoint: "http://localhost/v1",
  databaseId: "orderup",
  databaseName: "OrderUp",
  teamId: "business",
  teamName: "Business",
} as const;

export const LOCKED_TABLE_WRITERS: readonly string[] = ["owner", "manager", "munshi"];

export const ADMIN_TABLE_WRITERS: readonly string[] = ["owner", "manager"];

export const ADMIN_TABLES: readonly string[] = ["business_settings", "branches", "staff", "devices"];

export const SAFE_INTEGER_RANGE = { min: -Number.MAX_SAFE_INTEGER, max: Number.MAX_SAFE_INTEGER } as const;

export const DATE_SIZE = 10;
