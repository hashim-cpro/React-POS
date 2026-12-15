import type { SyncStatus } from "@orderup/sync";

const changes = (count: number): string => (count === 1 ? "1 change" : `${count} changes`);

export const syncHeadline = (status: Pick<SyncStatus, "online" | "syncing" | "pending">): string => {
  if (status.syncing) return "Syncing…";
  const connection = status.online ? "Online" : "Offline";
  if (status.pending) return `${connection} · ${changes(status.pending)} waiting to sync`;
  return status.online ? "Online · up to date" : "Offline · no changes waiting";
};
