import { StyleSheet, View, type ViewProps } from "react-native";
import { color, radius, space } from "../theme/tokens.ts";

export const Card = ({ style, ...props }: ViewProps) => <View {...props} style={[styles.card, style]} />;

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderColor: color.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg, padding: space.lg, gap: space.md },
});
