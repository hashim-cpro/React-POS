import type { Table } from "@orderup/sync";
import { ADMIN_TABLES, ADMIN_TABLE_WRITERS, LOCKED_TABLE_WRITERS, PROJECT } from "./project.ts";

const EVERY_MEMBER: readonly (string | undefined)[] = [undefined];

const team = (role?: string): string => (role ? `team:${PROJECT.teamId}/${role}` : `team:${PROJECT.teamId}`);

const grant = (action: "read" | "create" | "update", role?: string): string => `${action}("${team(role)}")`;

const writers = (table: Table): readonly (string | undefined)[] => {
  if (table.origin === "server" || table.policy !== "record") return [];
  if (table.locked) return LOCKED_TABLE_WRITERS;
  return ADMIN_TABLES.includes(table.name) ? ADMIN_TABLE_WRITERS : EVERY_MEMBER;
};

export const tablePermissions = (table: Table): string[] => [
  grant("read"),
  ...writers(table).flatMap((role) => [grant("create", role), grant("update", role)]),
];
