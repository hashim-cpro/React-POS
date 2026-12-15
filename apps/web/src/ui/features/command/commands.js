import { shortcuts } from "../../app/shortcuts";
import { formatMoney } from "../../../lib/format";
import { themes } from "../../theme/themes";
import { addToCart } from "../sales/cartSlice";
import { appearanceChanged } from "../settings/appearanceSlice";
import { settingPath, settingsSections } from "../settings/settingsSections";
import { TILL_PATH } from "../settings/navigationSlice";

export const COMMAND_GROUPS = ["Actions", "Products", "Pages", "Settings"];

const SETTINGS_ICON = { nav: "settings" };

const actionCommands = ({ navigate, dispatch, shell, appearance }) => [
  { id: "new-sale", group: "Actions", label: "New sale", detail: "Sales · start a new bill", icon: { nav: "sales" }, shortcut: shortcuts.newSale, run: () => navigate(TILL_PATH) },
  { id: "new-product", group: "Actions", label: "New product", detail: "Inventory · add an item", icon: { nav: "inventory" }, keywords: "add item", run: () => navigate("/inventory", { state: { intent: "new" } }) },
  { id: "add-purchase", group: "Actions", label: "Add purchase", detail: "Purchases · start a new stock bill", icon: { nav: "purchases" }, keywords: "stock supplier bill buy", run: () => navigate("/purchases") },
  { id: "add-expense", group: "Actions", label: "Add expense", detail: "Expenses · record a cost", icon: { nav: "expenses" }, keywords: "spend cost", run: () => navigate("/expenses") },
  { id: "customise-navigation", group: "Actions", label: "Customise navigation", detail: "Reorder, hide, pin views", icon: { hero: "squares-2x2" }, keywords: "rail sidebar menu pin order", run: shell.openNavEditor },
  { id: "shortcut-sheet", group: "Actions", label: "Keyboard shortcuts", detail: "Every key for this page", icon: { hero: "command-line" }, keywords: "keys hotkeys help", shortcut: shortcuts.shortcutSheet, run: shell.openShortcutSheet },
  {
    id: "focus-mode",
    group: "Actions",
    label: appearance.focusMode ? "Leave focus mode" : "Focus mode",
    detail: "Hide the top bar and narrow the rail",
    icon: { hero: "arrows-pointing-in" },
    keywords: "screen space compact",
    shortcut: shortcuts.focusMode,
    run: () => dispatch(appearanceChanged({ focusMode: !appearance.focusMode })),
  },
];

const pageCommands = ({ navigate, entries }) =>
  entries.map((entry) => ({
    id: `go-${entry.key}`,
    group: "Pages",
    label: entry.label,
    detail: entry.kind === "view" ? entry.sub : undefined,
    icon: entry.icon,
    shortcut: entry.shortcut,
    keywords: `go to open ${entry.sub}`,
    run: () => navigate(entry.to),
  }));

const settingCommands = ({ navigate, dispatch }) => [
  ...settingsSections.flatMap((section) => [
    { id: `settings-${section.id}`, group: "Settings", label: `${section.label} settings`, icon: SETTINGS_ICON, run: () => navigate(settingPath(section)) },
    ...section.settings.map((setting) => ({
      id: `setting-${section.id}-${setting.id}`,
      group: "Settings",
      label: setting.label,
      detail: section.label,
      icon: SETTINGS_ICON,
      keywords: setting.keywords,
      run: () => navigate(settingPath(section, setting)),
    })),
  ]),
  ...themes.map((theme) => ({
    id: `theme-${theme.id}`,
    group: "Settings",
    label: `Theme: ${theme.name}`,
    detail: "Appearance",
    icon: SETTINGS_ICON,
    keywords: "appearance colour color dark light",
    run: () => dispatch(appearanceChanged({ theme: theme.id, matchDevice: false })),
  })),
];

export const buildCommands = (context) => [...actionCommands(context), ...pageCommands(context), ...settingCommands(context)];

export const productCommands = ({ products, navigate, dispatch }) =>
  products.map((product) => ({
    id: `product-${product.id}`,
    group: "Products",
    label: product.name,
    detail: [product.sku, `${product.quantity} in stock`].filter(Boolean).join(" · "),
    icon: { hero: "tag" },
    trailing: product.retailPrice !== undefined ? formatMoney(product.retailPrice) : undefined,
    run: () => {
      dispatch(addToCart(product));
      navigate(TILL_PATH);
    },
  }));
