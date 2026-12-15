import type { AppwriteColumn } from "./appwriteTypes.ts";
import type { RemoteColumn } from "./schemaApi.ts";

const remoteKind = (column: RemoteColumn): string => (column.format === "enum" ? "enum" : column.type);

const localKind = (column: AppwriteColumn): string => (column.type === "string" ? "enum" : column.type);

export const typeConflict = (local: AppwriteColumn, remote: RemoteColumn): boolean => localKind(local) !== remoteKind(remote);

const same = (left: unknown, right: unknown): boolean => JSON.stringify(left ?? null) === JSON.stringify(right ?? null);

const specificDifferences = (local: AppwriteColumn, remote: RemoteColumn): boolean => {
  switch (local.type) {
    case "varchar":
      return !same(local.size, remote.size);
    case "integer":
      return (local.min !== undefined && !same(local.min, remote.min)) || (local.max !== undefined && !same(local.max, remote.max));
    case "string":
      return !same(local.elements, remote.elements);
    case "boolean":
    case "datetime":
      return false;
  }
};

export const needsUpdate = (local: AppwriteColumn, remote: RemoteColumn): boolean =>
  local.required !== remote.required || !same(local.default, remote.default) || specificDifferences(local, remote);
