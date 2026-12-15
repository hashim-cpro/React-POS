import { StyleSheet, View } from "react-native";
import { color, radius, space } from "../theme/tokens.ts";
import { AppText } from "./AppText.tsx";

type BadgeTone = "danger" | "warning" | "success" | "neutral";

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

const TEXT_TONES = { danger: "danger", warning: "warning", success: "success", neutral: "muted" } as const;

export const Badge = ({ label, tone = "neutral" }: BadgeProps) => (
  <View style={[styles.badge, styles[tone]]}>
    <AppText variant="caption" tone={TEXT_TONES[tone]}>
      {label}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  badge: { alignSelf: "flex-end", paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: radius.full },
  danger: { backgroundColor: color.dangerSoft },
  warning: { backgroundColor: color.warningSoft },
  success: { backgroundColor: color.successSoft },
  neutral: { backgroundColor: color.surfaceSunken },
});
