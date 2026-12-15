import { Text, type TextProps } from "react-native";
import { tone as tones, type as types, type Tone, type TypeVariant } from "../theme/tokens.ts";

export interface AppTextProps extends TextProps {
  variant?: TypeVariant;
  tone?: Tone;
}

export const AppText = ({ variant = "body", tone = "default", style, ...props }: AppTextProps) => (
  <Text {...props} style={[types[variant], { color: tones[tone] }, style]} />
);
