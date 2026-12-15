import { useEffect, useState, type ComponentType } from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import { TabBar } from "../components/TabBar.tsx";
import { KhataScreen } from "../khata/KhataScreen.tsx";
import { PartyScreen } from "../party/PartyScreen.tsx";
import { RecoveryScreen } from "../recovery/RecoveryScreen.tsx";
import { SyncScreen } from "../sync/SyncScreen.tsx";
import { color } from "../theme/tokens.ts";
import { TABS, type TabId, type TabScreenProps } from "./tabs.ts";

const SCREENS: Record<TabId, ComponentType<TabScreenProps>> = { khata: KhataScreen, recovery: RecoveryScreen, sync: SyncScreen };

export const Navigator = () => {
  const [tab, setTab] = useState<TabId>("khata");
  const [partyId, setPartyId] = useState<string | null>(null);

  useEffect(() => {
    if (!partyId) return undefined;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      setPartyId(null);
      return true;
    });
    return () => subscription.remove();
  }, [partyId]);

  if (partyId) return <PartyScreen partyId={partyId} onBack={() => setPartyId(null)} />;
  const Screen = SCREENS[tab];
  return (
    <View style={styles.root}>
      <Screen onOpenParty={setPartyId} />
      <TabBar tabs={TABS} active={tab} onChange={setTab} />
    </View>
  );
};

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: color.canvas } });
