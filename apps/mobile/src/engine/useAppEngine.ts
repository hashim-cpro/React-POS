import { useEffect, useRef, useState } from "react";
import type { Engine } from "@orderup/sync";
import { problemText } from "../lib/problems.ts";
import { bootEngine, createAppEngine, type EngineSetup } from "./createAppEngine.ts";

export type EngineState = { kind: "starting" } | { kind: "ready"; engine: Engine } | { kind: "failed"; problem: string };

interface Started {
  setup: EngineSetup;
  state: EngineState;
}

const STARTING: EngineState = { kind: "starting" };

export const useAppEngine = (setup: EngineSetup | null): EngineState => {
  const [started, setStarted] = useState<Started | null>(null);
  const previousStop = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (!setup) return undefined;
    let active = true;
    const engine = createAppEngine(setup);
    const booted = previousStop.current.then(() => bootEngine(engine, setup));
    booted.then(
      () => {
        if (active) setStarted({ setup, state: { kind: "ready", engine } });
      },
      (error: unknown) => {
        if (active) setStarted({ setup, state: { kind: "failed", problem: problemText(error) } });
      },
    );
    return () => {
      active = false;
      previousStop.current = booted.then(
        () => engine.stop(),
        () => engine.stop(),
      );
    };
  }, [setup]);

  return started && started.setup === setup ? started.state : STARTING;
};
