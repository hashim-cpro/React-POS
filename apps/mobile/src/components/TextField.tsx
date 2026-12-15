import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { color, radius, size, space, type as types } from "../theme/tokens.ts";
import { AppText } from "./AppText.tsx";

interface TextFieldProps extends TextInputProps {
  label?: string;
}

export const TextField = ({ label, style, ...props }: TextFieldProps) => (
  <View style={styles.root}>
    {label ? (
      <AppText variant="label" tone="secondary">
        {label}
      </AppText>
    ) : null}
    <TextInput placeholderTextColor={color.textPlaceholder} {...props} style={[styles.input, style]} />
  </View>
);

const styles = StyleSheet.create({
  root: { gap: space.xs },
  input: { ...types.body, color: color.text, minHeight: size.touchMin, paddingHorizontal: space.md, borderRadius: radius.lg, backgroundColor: color.field },
});
