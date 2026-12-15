type Listener = () => void;

export const createNotifier = () => {
  const listeners = new Map<Listener, ReadonlySet<string>>();

  return {
    subscribe(tables: readonly string[], listener: Listener): () => void {
      const own = () => listener();
      listeners.set(own, new Set(tables));
      return () => {
        listeners.delete(own);
      };
    },
    emit(tables: Iterable<string>): void {
      const changed = new Set(tables);
      if (!changed.size) return;
      for (const [listener, watched] of [...listeners]) {
        if ([...watched].some((table) => changed.has(table))) listener();
      }
    },
  };
};

export type Notifier = ReturnType<typeof createNotifier>;
