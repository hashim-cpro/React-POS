import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { CenteredMessage } from "../components/CenteredMessage.tsx";
import { EngineGate } from "../engine/EngineGate.tsx";
import { SessionProvider } from "../session/SessionProvider.tsx";
import { Navigator } from "./Navigator.tsx";
import { useBoot } from "./useBoot.ts";

export const App = () => {
  const state = useBoot();
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {state.kind === "loading" && <CenteredMessage message="Starting…" />}
      {state.kind === "failed" && <CenteredMessage message={`OrderUp could not start: ${state.problem}`} tone="danger" />}
      {state.kind === "ready" && (
        <SessionProvider boot={state.boot}>
          <EngineGate>
            <Navigator />
          </EngineGate>
        </SessionProvider>
      )}
    </SafeAreaProvider>
  );
};
