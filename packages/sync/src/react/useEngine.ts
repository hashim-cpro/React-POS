import { useContext } from "react";
import type { Engine } from "../engine/types.ts";
import { EngineContext } from "./EngineContext.ts";

export const useEngine = (): Engine => {
  const engine = useContext(EngineContext);
  if (!engine) throw new Error("useEngine must be used inside an EngineProvider");
  return engine;
};
