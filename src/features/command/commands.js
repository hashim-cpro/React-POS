import { navigation } from "../../app/navigation";
import { shortcuts } from "../../app/shortcuts";
import { themes } from "../../theme/themes";
import { appearanceChanged } from "../settings/appearanceSlice";
import { addToCart } from "../sales/cartSlice";

export const buildCommands = ({ navigate, dispatch }) => [
  { id: "new-sale", group: "Actions", label: "New sale", shortcut: shortcuts.newSale, run: () => navigate("/sales") },
  { id: "new-product", group: "Actions", label: "New product", keywords: "add item inventory", run: () => navigate("/inventory", { state: { intent: "new" } }) },
  { id: "add-purchase", group: "Actions", label: "Add purchase", keywords: "stock supplier bill buy", run: () => navigate("/purchases") },
  { id: "add-expense", group: "Actions", label: "Add expense", keywords: "spend cost", run: () => navigate("/expenses") },
  ...navigation.map((item) => ({
    id: `page-${item.path}`,
    group: "Pages",
    label: `Go to ${item.label}`,
    shortcut: item.shortcut,
    run: () => navigate(item.path),
  })),
  ...themes.map((theme) => ({
    id: `theme-${theme.id}`,
    group: "Settings",
    label: `Theme: ${theme.name}`,
    keywords: "appearance colour color dark light",
    run: () => dispatch(appearanceChanged({ theme: theme.id, matchDevice: false })),
  })),
  { id: "text-size", group: "Settings", label: "Text size", keywords: "font bigger larger appearance", run: () => navigate("/settings") },
  { id: "keyboard", group: "Settings", label: "Keyboard shortcuts", keywords: "keys hotkeys", run: () => navigate("/settings") },
];

export const productCommands = ({ products, navigate, dispatch }) =>
  products.map((product) => ({
    id: `product-${product.id}`,
    group: "Products",
    label: product.name,
    detail: `${product.quantity} in stock`,
    product,
    run: () => {
      dispatch(addToCart(product));
      navigate("/sales");
    },
  }));
