import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { AppText } from "../components/AppText.tsx";
import { BalanceFigure } from "../components/BalanceFigure.tsx";
import { Card } from "../components/Card.tsx";
import { CenteredMessage } from "../components/CenteredMessage.tsx";
import { QueryProblem } from "../components/QueryProblem.tsx";
import { Screen } from "../components/Screen.tsx";
import { SectionTitle } from "../components/SectionTitle.tsx";
import { SegmentedControl } from "../components/SegmentedControl.tsx";
import { partyDetails } from "../lib/party.ts";
import { formatPeriod, PERIOD_LABELS, PERIOD_PRESETS, type PeriodPreset } from "../lib/period.ts";
import { space } from "../theme/tokens.ts";
import { PartyActions } from "./PartyActions.tsx";
import { PaymentForm } from "./PaymentForm.tsx";
import { StatementList } from "./StatementList.tsx";
import { UnpaidBills } from "./UnpaidBills.tsx";
import { usePartyLedger } from "./usePartyLedger.ts";

interface PartyScreenProps {
  partyId: string;
  onBack: () => void;
}

const PERIOD_OPTIONS = PERIOD_PRESETS.map((value) => ({ value, label: PERIOD_LABELS[value] }));

export const PartyScreen = ({ partyId, onBack }: PartyScreenProps) => {
  const [preset, setPreset] = useState<PeriodPreset>("settled");
  const [paying, setPaying] = useState(false);
  const { data, loading, error } = usePartyLedger(partyId, preset);

  if (!data) {
    return (
      <Screen title="Party" onBack={onBack}>
        <QueryProblem error={error} />
        {loading ? null : <CenteredMessage message="This party is not on this device" />}
      </Screen>
    );
  }

  return (
    <Screen title={data.party.name} subtitle={partyDetails(data.party)} onBack={onBack}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Card style={styles.summary}>
          <BalanceFigure balance={data.balance} large />
          {data.party.termsDays > 0 ? (
            <AppText variant="caption" tone="muted">
              {`Terms: ${data.party.termsDays} days`}
            </AppText>
          ) : null}
          <PartyActions ledger={data} onRecordPayment={() => setPaying(true)} />
        </Card>
        {paying ? <PaymentForm partyId={partyId} balance={data.balance} onDone={() => setPaying(false)} /> : null}
        <SectionTitle>Unpaid bills</SectionTitle>
        <UnpaidBills documents={data.unpaid} />
        <SectionTitle>{`Statement · ${formatPeriod(data.statement)}`}</SectionTitle>
        <View style={styles.periods}>
          <SegmentedControl options={PERIOD_OPTIONS} value={preset} onChange={setPreset} />
        </View>
        <StatementList statement={data.statement} />
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: { paddingBottom: space.xl * 2 },
  summary: { margin: space.lg, marginBottom: 0 },
  periods: { paddingHorizontal: space.lg, paddingBottom: space.md },
});
