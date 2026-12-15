import { Linking, Share, StyleSheet, View } from "react-native";
import { Button } from "../components/Button.tsx";
import { dueWording } from "../lib/balance.ts";
import { callLink, whatsappLink } from "../lib/deepLinks.ts";
import { messagingNumberOf } from "../lib/party.ts";
import { statementText } from "../lib/statementText.ts";
import { space } from "../theme/tokens.ts";
import type { PartyLedger } from "./loadPartyLedger.ts";

interface PartyActionsProps {
  ledger: PartyLedger;
  onRecordPayment: () => void;
}

const open = (link: string | null) => {
  if (link) void Linking.openURL(link);
};

export const PartyActions = ({ ledger, onRecordPayment }: PartyActionsProps) => {
  const { party, balance, statement, unpaid } = ledger;
  const call = callLink(party.phone || party.whatsapp);
  const whatsapp = whatsappLink(messagingNumberOf(party), `${party.name}: ${dueWording(balance)}`);
  const share = () => void Share.share({ title: `Statement for ${party.name}`, message: statementText({ partyName: party.name, statement, unpaid }) });

  return (
    <View style={styles.actions}>
      <Button label="Record payment" variant="primary" onPress={onRecordPayment} />
      <Button label="Call" onPress={() => open(call)} disabled={!call} />
      <Button label="WhatsApp" onPress={() => open(whatsapp)} disabled={!whatsapp} />
      <Button label="Share statement" onPress={share} />
    </View>
  );
};

const styles = StyleSheet.create({ actions: { flexDirection: "row", flexWrap: "wrap", gap: space.sm } });
