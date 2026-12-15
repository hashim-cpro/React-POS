import { useEffect, useState } from "react";
import { openDatabaseAsync } from "expo-sqlite";
import { problemText } from "../lib/problems.ts";
import { loadDeviceId, loadServerSettings } from "../platform/storedValues.ts";
import type { Boot } from "../session/SessionContext.ts";

const DATABASE_FILE = "orderup.db";

export type BootState = { kind: "loading" } | { kind: "ready"; boot: Boot } | { kind: "failed"; problem: string };

export const useBoot = (): BootState => {
  const [state, setState] = useState<BootState>({ kind: "loading" });

  useEffect(() => {
    let active = true;
    Promise.all([openDatabaseAsync(DATABASE_FILE), loadDeviceId(), loadServerSettings()]).then(
      ([db, deviceId, settings]) => {
        if (active) setState({ kind: "ready", boot: { db, deviceId, settings } });
      },
      (error: unknown) => {
        if (active) setState({ kind: "failed", problem: problemText(error) });
      },
    );
    return () => {
      active = false;
    };
  }, []);

  return state;
};
