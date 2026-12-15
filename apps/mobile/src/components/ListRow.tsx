import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { color, space } from "../theme/tokens.ts";
import { AppText } from "./AppText.tsx";

interface ListRowProps {
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  footer?: ReactNode;
  onPress?: () => void;
}

export const ListRow = ({ title, subtitle, trailing, footer, onPress }: ListRowProps) => (
  <Pressable
    disabled={!onPress}
    onPress={onPress}
    accessibilityRole={onPress ? "button" : undefined}
    style={({ pressed }) => [styles.row, pressed && styles.pressed]}
  >
    <View style={styles.main}>
      <View style={styles.text}>
        <AppText variant="title3" numberOfLines={2}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="bodySm" tone="muted" numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
    </View>
    {footer}
  </Pressable>
);

const styles = StyleSheet.create({
  row: { paddingHorizontal: space.lg, paddingVertical: space.md, gap: space.sm, backgroundColor: color.surface, borderBottomColor: color.border, borderBottomWidth: StyleSheet.hairlineWidth },
  pressed: { backgroundColor: color.surfaceSunken },
  main: { flexDirection: "row", alignItems: "center", gap: space.md },
  text: { flex: 1, gap: 2 },
  trailing: { alignItems: "flex-end", gap: 2 },
});
