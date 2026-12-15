import { createElement, type ReactNode } from "react";
import type { Engine } from "../engine/types.ts";
import { EngineContext } from "./EngineContext.ts";

export interface EngineProviderProps {
  engine: Engine;
  children?: ReactNode;
}

export const EngineProvider = ({ engine, children }: EngineProviderProps) => createElement(EngineContext.Provider, { value: engine }, children);
