import { StyleSheet } from "react-native";
import { space } from "../theme/tokens.ts";
import { AppText } from "./AppText.tsx";

interface QueryProblemProps {
  error: Error | undefined;
}

export const QueryProblem = ({ error }: QueryProblemProps) =>
  error ? (
    <AppText tone="danger" style={styles.text}>
      {error.message}
    </AppText>
  ) : null;

const styles = StyleSheet.create({ text: { padding: space.lg } });
