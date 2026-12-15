import { createContext } from "react";
import type { Engine } from "../engine/types.ts";

export const EngineContext = createContext<Engine | null>(null);
