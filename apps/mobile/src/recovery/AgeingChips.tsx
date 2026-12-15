import { AGEING_BUCKETS, formatMoney } from "@orderup/domain";
import { StyleSheet, View } from "react-native";
import { Badge } from "../components/Badge.tsx";
import { BUCKET_LABELS, type Buckets } from "../lib/recovery.ts";
import { space } from "../theme/tokens.ts";

interface AgeingChipsProps {
  buckets: Buckets;
}

const OVERDUE_TONES = { notDue: "neutral", days0To30: "warning", days31To60: "warning", days61To90: "danger", over90: "danger" } as const;

export const AgeingChips = ({ buckets }: AgeingChipsProps) => (
  <View style={styles.row}>
    {AGEING_BUCKETS.filter((bucket) => buckets[bucket] > 0).map((bucket) => (
      <Badge key={bucket} label={`${BUCKET_LABELS[bucket]}: ${formatMoney(buckets[bucket])}`} tone={OVERDUE_TONES[bucket]} />
    ))}
  </View>
);

const styles = StyleSheet.create({ row: { flexDirection: "row", flexWrap: "wrap", gap: space.xs } });
