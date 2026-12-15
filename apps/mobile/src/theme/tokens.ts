export const color = {
  accent: "#9747ff",
  accentPressed: "#7424dd",
  onAccent: "#ffffff",
  accentText: "#7d2ee8",
  accentSoft: "#f3ebff",
  canvas: "#f6f8fc",
  surface: "#ffffff",
  surfaceSunken: "#f3f4f6",
  field: "#e6e9f3",
  border: "#dfe2e8",
  borderStrong: "#8b93a7",
  text: "#111827",
  textSecondary: "#4b5563",
  textMuted: "#5b6779",
  textPlaceholder: "#9db2ce",
  successText: "#0a7454",
  successSoft: "#e3f9f2",
  warningText: "#a14800",
  warningSoft: "#fff1e6",
  dangerText: "#c01b33",
  dangerSoft: "#fde8eb",
  infoText: "#1d68ad",
  infoSoft: "#e7f1fb",
} as const;

export const radius = { xs: 4, sm: 6, lg: 8, xl: 12, full: 9999 } as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;

export const size = { controlMd: 40, touchMin: 44, tabBar: 56 } as const;

export const type = {
  title1: { fontSize: 24, lineHeight: 32, fontWeight: "600" },
  title2: { fontSize: 18, lineHeight: 26, fontWeight: "600" },
  title3: { fontSize: 15, lineHeight: 22, fontWeight: "600" },
  label: { fontSize: 14, lineHeight: 20, fontWeight: "500" },
  body: { fontSize: 14, lineHeight: 20, fontWeight: "400" },
  bodySm: { fontSize: 13, lineHeight: 18, fontWeight: "400" },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: "400" },
  overline: { fontSize: 11, lineHeight: 16, fontWeight: "600", letterSpacing: 0.66, textTransform: "uppercase" },
  figure: { fontSize: 24, lineHeight: 30, fontWeight: "600" },
} as const;

export type TypeVariant = keyof typeof type;

export const tone = {
  default: color.text,
  secondary: color.textSecondary,
  muted: color.textMuted,
  accent: color.accentText,
  success: color.successText,
  warning: color.warningText,
  danger: color.dangerText,
  onAccent: color.onAccent,
} as const;

export type Tone = keyof typeof tone;
