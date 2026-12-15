import { StyleSheet } from "react-native";
import type { Tone } from "../theme/tokens.ts";
import { AppText } from "./AppText.tsx";
import { Card } from "./Card.tsx";

interface FigureTileProps {
  label: string;
  value: string;
  tone?: Tone;
}

export const FigureTile = ({ label, value, tone = "default" }: FigureTileProps) => (
  <Card style={styles.tile}>
    <AppText variant="overline" tone="muted">
      {label}
    </AppText>
    <AppText variant="title2" tone={tone} numberOfLines={1} adjustsFontSizeToFit>
      {value}
    </AppText>
  </Card>
);

const styles = StyleSheet.create({ tile: { flex: 1, gap: 4 } });
