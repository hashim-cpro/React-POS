import { useEffect, useRef, useState } from "react";
import type { Engine } from "../engine/types.ts";
import { useEngine } from "./useEngine.ts";

export interface LiveQuery<T> {
  data: T | undefined;
  loading: boolean;
  error: Error | undefined;
}

const asError = (error: unknown): Error => (error instanceof Error ? error : new Error(String(error)));

export const useLiveQuery = <T>(read: (engine: Engine) => Promise<T>, tables: readonly string[], deps: readonly unknown[]): LiveQuery<T> => {
  const engine = useEngine();
  const [state, setState] = useState<LiveQuery<T>>({ data: undefined, loading: true, error: undefined });
  const readRef = useRef(read);

  useEffect(() => {
    readRef.current = read;
  });
  const tableKey = tables.join("\u0000");

  useEffect(() => {
    let active = true;
    let version = 0;
    const load = () => {
      version += 1;
      const current = version;
      setState((previous) => (previous.loading ? previous : { ...previous, loading: true }));
      readRef.current(engine).then(
        (data) => {
          if (active && current === version) setState({ data, loading: false, error: undefined });
        },
        (error: unknown) => {
          if (active && current === version) setState((previous) => ({ data: previous.data, loading: false, error: asError(error) }));
        },
      );
    };
    load();
    const unsubscribe = engine.subscribe(tableKey.split("\u0000"), load);
    return () => {
      active = false;
      unsubscribe();
    };
  }, [engine, tableKey, ...deps]);

  return state;
};
