import { StyleSheet, View } from "react-native";
import { color, space, type Tone } from "../theme/tokens.ts";
import { AppText } from "./AppText.tsx";

interface CenteredMessageProps {
  message: string;
  tone?: Tone;
}

export const CenteredMessage = ({ message, tone = "muted" }: CenteredMessageProps) => (
  <View style={styles.root}>
    <AppText tone={tone} style={styles.text}>
      {message}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", justifyContent: "center", padding: space.xl, backgroundColor: color.canvas },
  text: { textAlign: "center" },
});
