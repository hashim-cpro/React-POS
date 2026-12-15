import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { color, size } from "../theme/tokens.ts";
import { AppText } from "./AppText.tsx";
import type { SegmentOption } from "./SegmentedControl.tsx";

interface TabBarProps<T extends string> {
  tabs: readonly SegmentOption<T>[];
  active: T;
  onChange: (value: T) => void;
}

export const TabBar = <T extends string>({ tabs, active, onChange }: TabBarProps<T>) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom }]} accessibilityRole="tablist">
      {tabs.map((tab) => {
        const selected = tab.value === active;
        return (
          <Pressable key={tab.value} accessibilityRole="tab" accessibilityState={{ selected }} onPress={() => onChange(tab.value)} style={styles.tab}>
            <AppText variant="label" tone={selected ? "accent" : "muted"}>
              {tab.label}
            </AppText>
            <View style={[styles.indicator, selected && styles.indicatorActive]} />
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: { flexDirection: "row", backgroundColor: color.surface, borderTopColor: color.border, borderTopWidth: StyleSheet.hairlineWidth },
  tab: { flex: 1, height: size.tabBar, alignItems: "center", justifyContent: "center", gap: 6 },
  indicator: { width: 24, height: 3, borderRadius: 2 },
  indicatorActive: { backgroundColor: color.accent },
});
