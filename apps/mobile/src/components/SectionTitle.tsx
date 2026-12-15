import { StyleSheet } from "react-native";
import { space } from "../theme/tokens.ts";
import { AppText } from "./AppText.tsx";

interface SectionTitleProps {
  children: string;
}

export const SectionTitle = ({ children }: SectionTitleProps) => (
  <AppText variant="overline" tone="muted" style={styles.title}>
    {children}
  </AppText>
);

const styles = StyleSheet.create({ title: { paddingHorizontal: space.lg, paddingTop: space.xl, paddingBottom: space.sm } });
