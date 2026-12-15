import { ScrollView, StyleSheet } from "react-native";
import { AppText } from "../components/AppText.tsx";
import { Screen } from "../components/Screen.tsx";
import { SectionTitle } from "../components/SectionTitle.tsx";
import { useSession } from "../session/useSession.ts";
import { space } from "../theme/tokens.ts";
import { AccountCard } from "./AccountCard.tsx";
import { ServerForm } from "./ServerForm.tsx";
import { SyncStatusCard } from "./SyncStatusCard.tsx";

export const SyncScreen = () => {
  const { deviceId } = useSession();
  return (
    <Screen title="Sync">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <SyncStatusCard />
        <SectionTitle>Account</SectionTitle>
        <AccountCard />
        <SectionTitle>Server</SectionTitle>
        <ServerForm />
        <AppText variant="caption" tone="muted" style={styles.device}>
          {`This device: ${deviceId}`}
        </AppText>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: { padding: space.lg },
  device: { paddingTop: space.xl },
});
