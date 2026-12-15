import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { color, size, space } from "../theme/tokens.ts";
import { AppText } from "./AppText.tsx";

interface ScreenProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  children: ReactNode;
}

export const Screen = ({ title, subtitle, onBack, children }: ScreenProps) => {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + space.sm }]}>
        {onBack ? (
          <Pressable accessibilityRole="button" onPress={onBack} style={styles.back} hitSlop={space.sm}>
            <AppText variant="label" tone="accent">
              ‹ Back
            </AppText>
          </Pressable>
        ) : null}
        <AppText variant="title1" accessibilityRole="header" numberOfLines={2}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="bodySm" tone="muted">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.canvas },
  header: { paddingHorizontal: space.lg, paddingBottom: space.md, gap: 2, backgroundColor: color.surface, borderBottomColor: color.border, borderBottomWidth: StyleSheet.hairlineWidth },
  back: { minHeight: size.controlMd - space.md, justifyContent: "center", alignSelf: "flex-start" },
});
