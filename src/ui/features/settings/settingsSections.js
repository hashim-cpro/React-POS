import AppearanceSettings from "./AppearanceSettings";
import FieldsSettings from "./FieldsSettings";
import KeyboardSettings from "./KeyboardSettings";
import NavigationSettings from "./NavigationSettings";
import ReportsSettings from "../reports/ReportsSettings";

export const settingsSections = [
  {
    id: "appearance",
    label: "Appearance",
    component: AppearanceSettings,
    settings: [
      { id: "theme", label: "Theme", keywords: "colour color dark light gallery" },
      { id: "match-device", label: "Match device", keywords: "dark mode automatic system" },
      { id: "text-size", label: "Text size", keywords: "font bigger larger smaller zoom" },
      { id: "text-product", label: "Product name size", keywords: "text size font" },
      { id: "text-table", label: "Table text size", keywords: "lists font" },
      { id: "text-cart", label: "Cart and totals size", keywords: "text font" },
      { id: "text-ui", label: "Button and label size", keywords: "text font" },
      { id: "density", label: "Density", keywords: "compact comfortable large touch spacing" },
      { id: "focus-mode", label: "Focus mode", keywords: "hide top bar narrow sidebar rail" },
      { id: "product-tiles", label: "Product tiles", keywords: "pictures images text" },
      { id: "name-lines", label: "Name lines in tiles", keywords: "wrap product" },
      { id: "size-chip", label: "Size chip", keywords: "5kg 3L product" },
      { id: "highlight-matches", label: "Highlight search matches", keywords: "search" },
      { id: "animations", label: "Animations", keywords: "motion reduce off" },
      { id: "speed", label: "Animation speed", keywords: "motion faster slower" },
      { id: "splash", label: "Splash screen", keywords: "logo loading new tab" },
    ],
  },
  {
    id: "keyboard",
    label: "Keyboard",
    component: KeyboardSettings,
    settings: [
      { id: "keyboard-preset", label: "Keyboard preset", keywords: "browser kiosk desktop app shortcuts keys reset" },
      { id: "keys-global", label: "Global shortcuts", keywords: "keys hotkeys remap" },
      { id: "focus", label: "Type anywhere to search", keywords: "focus scan field enter charges" },
      { id: "undo-window", label: "Undo window", keywords: "toast seconds" },
    ],
  },
  {
    id: "navigation",
    label: "Navigation",
    component: NavigationSettings,
    settings: [
      { id: "navigation-order", label: "Customise navigation", keywords: "rail order pin hide views pages sidebar" },
      { id: "phone-bar", label: "Phone bottom bar", keywords: "mobile slots" },
    ],
  },
  {
    id: "fields",
    label: "Fields",
    component: FieldsSettings,
    settings: [{ id: "deleted-fields", label: "Deleted fields", keywords: "restore columns custom" }],
  },
  {
    id: "reports",
    label: "Reports",
    component: ReportsSettings,
    settings: [
      { id: "report-problem", label: "Report a problem", keywords: "bug feedback help support error issue" },
      { id: "recent-problems", label: "Recent problems", keywords: "errors crashes log sync failed" },
    ],
  },
];

export const DEFAULT_SECTION_ID = settingsSections[0].id;

export const findSettingsSection = (id) => settingsSections.find((section) => section.id === id);

export const settingPath = (section, setting) => `/settings/${section.id}${setting ? `#${setting.id}` : ""}`;
