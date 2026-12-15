import { Pressable, StyleSheet } from "react-native";
import { color, radius, size, space } from "../theme/tokens.ts";
import { AppText } from "./AppText.tsx";

type ButtonVariant = "primary" | "secondary";

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
}

export const Button = ({ label, onPress, variant = "secondary", disabled = false }: ButtonProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ disabled }}
    disabled={disabled}
    onPress={onPress}
    style={({ pressed }) => [styles.base, styles[variant], pressed && pressedStyles[variant], disabled && styles.disabled]}
  >
    <AppText variant="label" tone={variant === "primary" ? "onAccent" : "default"}>
      {label}
    </AppText>
  </Pressable>
);

const styles = StyleSheet.create({
  base: { minHeight: size.touchMin, paddingHorizontal: space.lg, borderRadius: radius.lg, alignItems: "center", justifyContent: "center" },
  primary: { backgroundColor: color.accent },
  secondary: { backgroundColor: color.surface, borderColor: color.border, borderWidth: 1 },
  disabled: { opacity: 0.5 },
});

const pressedStyles = StyleSheet.create({
  primary: { backgroundColor: color.accentPressed },
  secondary: { backgroundColor: color.surfaceSunken },
});
