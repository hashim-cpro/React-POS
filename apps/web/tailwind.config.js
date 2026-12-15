import plugin from "tailwindcss/plugin";
import { tailwindTokens } from "./src/ui/theme/tokens.js";

const shellWidths = { sm: "25em", md: "36em", lg: "50em", xl: "75em", "2xl": "104em" };

const scaled = (size, lineHeight, area, fontWeight, letterSpacing) => [
  `calc(${size}px * var(--fs-${area}))`,
  { lineHeight: `calc(${lineHeight}px * var(--fs-${area}))`, fontWeight, letterSpacing },
];

export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    screens: { sm: "360px", md: "600px", lg: "840px", xl: "1200px", "2xl": "1600px" },
    colors: {
      ...tailwindTokens.colors,
      transparent: "transparent",
      current: "currentColor",
      inherit: "inherit",
    },
    fontFamily: {
      sans: ["Poppins", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      text: ["Phantom Sans", "Poppins", "system-ui", "sans-serif"],
      mono: ["ui-monospace", "SF Mono", "Menlo", "Consolas", "monospace"],
    },
    fontSize: {
      display: scaled(32, 40, "ui", "600", "-0.01em"),
      "title-1": scaled(24, 32, "ui", "600"),
      "title-2": scaled(18, 26, "ui", "600"),
      "title-3": scaled(15, 22, "ui", "600"),
      "label-lg": scaled(16, 22, "ui", "600"),
      label: scaled(14, 20, "ui", "500"),
      "body-lg": scaled(16, 22, "ui"),
      "label-sm": scaled(13, 18, "ui", "500"),
      body: scaled(14, 20, "ui"),
      "body-sm": scaled(13, 18, "ui"),
      caption: scaled(12, 16, "ui"),
      overline: scaled(11, 16, "table", "600", "0.06em"),
      kbd: scaled(11, 16, "ui", "600"),
      "figure-lg": scaled(24, 30, "ui", "600"),
      product: scaled(14, 20, "product", "700"),
      "product-sm": scaled(13, 18, "product", "700"),
      table: scaled(14, 20, "table"),
      "table-sm": scaled(13, 18, "table"),
      cart: scaled(14, 20, "cart", "600"),
      "cart-label": scaled(15, 22, "cart", "600"),
      "cart-xl": scaled(40, 44, "cart", "600", "-0.02em"),
      nav: ["13px", "18px"],
      "nav-compact": ["11px", "14px"],
    },
    borderRadius: {
      none: "0",
      xs: "4px",
      sm: "6px",
      DEFAULT: "6px",
      md: "6px",
      lg: "8px",
      rail: "10px",
      xl: "12px",
      full: "9999px",
    },
    boxShadow: { ...tailwindTokens.boxShadow, none: "none" },
    extend: {
      spacing: tailwindTokens.spacing,
      transitionDuration: tailwindTokens.transitionDuration,
      transitionTimingFunction: { rail: "cubic-bezier(0.65, 0, 0.35, 1)" },
      keyframes: {
        timer: { from: { transform: "scaleX(1)" }, to: { transform: "scaleX(0)" } },
        flash: { from: { backgroundColor: "var(--success-soft)" } },
        rise: { from: { opacity: "0", transform: "translateY(8px)" } },
        skeleton: { from: { opacity: "1" }, to: { opacity: "0.45" } },
        "fade-out": { from: { opacity: "1" }, to: { opacity: "0" } },
      },
      animation: {
        timer: "timer var(--timer) linear forwards",
        flash: "flash calc(900ms * var(--motion-scale)) ease-out",
        rise: "rise var(--dur-fast) ease-out",
        skeleton: "skeleton calc(1200ms * var(--motion-scale)) ease-in-out infinite alternate",
        "flash-out": "fade-out calc(900ms * var(--motion-scale)) ease-out forwards",
      },
      zIndex: tailwindTokens.zIndex,
      borderColor: { DEFAULT: "var(--border)" },
      outlineColor: { DEFAULT: "var(--focus)" },
    },
  },
  plugins: [
    plugin(({ addVariant }) => {
      addVariant("keys", ":root[data-keys] &");
      addVariant("contrast", ':root[data-theme="contrast"] &');
      addVariant("touch", "@media (pointer: coarse)");
      addVariant("touchonly", "@media (hover: none) and (pointer: coarse) { :root:not([data-keyboard]) & }");
      addVariant("focused", ":root[data-focus] &");
      Object.entries(shellWidths).forEach(([name, width]) => {
        addVariant(`@${name}`, `@container shell (min-width: ${width})`);
        addVariant(`@max-${name}`, `@container shell not (min-width: ${width})`);
      });
    }),
  ],
};
