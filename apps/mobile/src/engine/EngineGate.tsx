import { useMemo, type ReactNode } from "react";
import { EngineProvider } from "@orderup/sync/react";
import { CenteredMessage } from "../components/CenteredMessage.tsx";
import { useSession } from "../session/useSession.ts";
import { useAppEngine } from "./useAppEngine.ts";

interface EngineGateProps {
  children: ReactNode;
}

export const EngineGate = ({ children }: EngineGateProps) => {
  const { db, deviceId, client, user, userChecked } = useSession();
  const setup = useMemo(() => (userChecked ? { db, deviceId, client, user } : null), [db, deviceId, client, user, userChecked]);
  const state = useAppEngine(setup);
  if (state.kind === "failed") return <CenteredMessage message={`The local database could not start: ${state.problem}`} tone="danger" />;
  if (state.kind === "starting") return <CenteredMessage message="Opening your khata…" />;
  return <EngineProvider engine={state.engine}>{children}</EngineProvider>;
};
