import { useMemo } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { formatMoney } from "@orderup/domain";
import type { TabScreenProps } from "../shell/tabs.ts";
import { AppText } from "../components/AppText.tsx";
import { CenteredMessage } from "../components/CenteredMessage.tsx";
import { FigureTile } from "../components/FigureTile.tsx";
import { ListRow } from "../components/ListRow.tsx";
import { QueryProblem } from "../components/QueryProblem.tsx";
import { Screen } from "../components/Screen.tsx";
import { formatDays } from "../lib/dates.ts";
import { totalBuckets } from "../lib/recovery.ts";
import { space } from "../theme/tokens.ts";
import { AgeingChips } from "./AgeingChips.tsx";
import { useRecovery } from "./useRecovery.ts";

export const RecoveryScreen = ({ onOpenParty }: TabScreenProps) => {
  const { data, loading, error } = useRecovery();
  const entries = useMemo(() => data ?? [], [data]);
  const buckets = useMemo(() => totalBuckets(entries), [entries]);
  const overdue = entries.reduce((total, entry) => total + entry.overdue, 0);
  const owed = entries.reduce((total, entry) => total + entry.balance, 0);

  return (
    <Screen title="Recovery">
      <View style={styles.top}>
        <View style={styles.figures}>
          <FigureTile label="Overdue" value={formatMoney(overdue)} tone="danger" />
          <FigureTile label="Owed to you" value={formatMoney(owed)} tone="success" />
        </View>
        <AgeingChips buckets={buckets} />
      </View>
      <QueryProblem error={error} />
      <FlatList
        data={entries}
        keyExtractor={(entry) => entry.party.id}
        renderItem={({ item }) => (
          <ListRow
            title={item.party.name}
            subtitle={item.oldestOverdueDays ? `Oldest bill ${formatDays(item.oldestOverdueDays)} overdue` : "Nothing overdue yet"}
            trailing={
              <>
                <AppText variant="title3">{formatMoney(item.balance)}</AppText>
                {item.overdue ? (
                  <AppText variant="caption" tone="danger">
                    {`${formatMoney(item.overdue)} overdue`}
                  </AppText>
                ) : null}
              </>
            }
            footer={<AgeingChips buckets={item.buckets} />}
            onPress={() => onOpenParty(item.party.id)}
          />
        )}
        ListEmptyComponent={loading ? undefined : <CenteredMessage message="Nobody owes you money right now" />}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  top: { padding: space.lg, gap: space.md },
  figures: { flexDirection: "row", gap: space.md },
});
