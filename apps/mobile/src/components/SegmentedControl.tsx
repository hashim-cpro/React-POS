import { Pressable, StyleSheet, View } from "react-native";
import { color, radius, size, space } from "../theme/tokens.ts";
import { AppText } from "./AppText.tsx";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
}

export const SegmentedControl = <T extends string>({ options, value, onChange }: SegmentedControlProps<T>) => (
  <View style={styles.root} accessibilityRole="tablist">
    {options.map((option) => {
      const selected = option.value === value;
      return (
        <Pressable
          key={option.value}
          accessibilityRole="tab"
          accessibilityState={{ selected }}
          onPress={() => onChange(option.value)}
          style={[styles.segment, selected && styles.selected]}
        >
          <AppText variant="label" tone={selected ? "accent" : "secondary"}>
            {option.label}
          </AppText>
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  root: { flexDirection: "row", flexWrap: "wrap", gap: space.xs, padding: space.xs, borderRadius: radius.lg, backgroundColor: color.surfaceSunken },
  segment: { minHeight: size.controlMd, paddingHorizontal: space.md, borderRadius: radius.sm, alignItems: "center", justifyContent: "center", flexGrow: 1 },
  selected: { backgroundColor: color.surface },
});
