import { useMemo, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { formatMoney } from "@orderup/domain";
import type { TabScreenProps } from "../shell/tabs.ts";
import { BalanceFigure } from "../components/BalanceFigure.tsx";
import { CenteredMessage } from "../components/CenteredMessage.tsx";
import { FigureTile } from "../components/FigureTile.tsx";
import { ListRow } from "../components/ListRow.tsx";
import { QueryProblem } from "../components/QueryProblem.tsx";
import { Screen } from "../components/Screen.tsx";
import { TextField } from "../components/TextField.tsx";
import { khataTotals, khataView } from "../lib/khata.ts";
import { partyDetails } from "../lib/party.ts";
import { space } from "../theme/tokens.ts";
import { useKhata } from "./useKhata.ts";

export const KhataScreen = ({ onOpenParty }: TabScreenProps) => {
  const [query, setQuery] = useState("");
  const { data, loading, error } = useKhata();
  const entries = useMemo(() => khataView(data ?? [], query), [data, query]);
  const totals = useMemo(() => khataTotals(data ?? []), [data]);

  return (
    <Screen title="Khata">
      <View style={styles.top}>
        <View style={styles.figures}>
          <FigureTile label="To receive" value={formatMoney(totals.receivable)} tone="success" />
          <FigureTile label="To pay" value={formatMoney(totals.payable)} tone="danger" />
        </View>
        <TextField placeholder="Search name, phone or area" value={query} onChangeText={setQuery} autoCorrect={false} clearButtonMode="while-editing" />
      </View>
      <QueryProblem error={error} />
      <FlatList
        data={entries}
        keyExtractor={(entry) => entry.party.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <ListRow
            title={item.party.name}
            subtitle={partyDetails(item.party)}
            trailing={<BalanceFigure balance={item.balance} />}
            onPress={() => onOpenParty(item.party.id)}
          />
        )}
        ListEmptyComponent={loading ? undefined : <CenteredMessage message={query ? "No party matches your search" : "No parties yet. They appear here once synced."} />}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  top: { padding: space.lg, gap: space.md },
  figures: { flexDirection: "row", gap: space.md },
});
