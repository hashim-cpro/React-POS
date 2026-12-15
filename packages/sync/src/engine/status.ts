export interface SyncStatus {
  online: boolean;
  syncing: boolean;
  pending: number;
  lastSyncedAt: string | null;
  lastError: string | null;
}

export const INITIAL_STATUS: SyncStatus = { online: false, syncing: false, pending: 0, lastSyncedAt: null, lastError: null };

export const createStatusStore = () => {
  let current = INITIAL_STATUS;
  const listeners = new Set<(status: SyncStatus) => void>();

  return {
    get: () => current,
    set(patch: Partial<SyncStatus>): void {
      const next = { ...current, ...patch };
      if ((Object.keys(next) as (keyof SyncStatus)[]).every((key) => next[key] === current[key])) return;
      current = next;
      for (const listener of [...listeners]) listener(current);
    },
    subscribe(listener: (status: SyncStatus) => void): () => void {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};

export type StatusStore = ReturnType<typeof createStatusStore>;
