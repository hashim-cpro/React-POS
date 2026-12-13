export const TEXT_SIZES = [
  { value: "default", label: "Default" },
  { value: "large", label: "Large" },
  { value: "larger", label: "Larger" },
  { value: "largest", label: "Largest" },
];

export const AREA_SIZES = [
  { value: "auto", label: "Auto" },
  { value: "default", label: "100" },
  { value: "large", label: "112" },
  { value: "larger", label: "125" },
  { value: "largest", label: "150" },
];

export const TEXT_AREAS_INFO = [
  { area: "product", title: "Product names", description: "Names in tiles, the cart, results and tables" },
  { area: "table", title: "Tables & lists", description: "Inventory, purchases, expenses, search results" },
  { area: "cart", title: "Cart & totals", description: "Line totals, quantities and the big total" },
  { area: "ui", title: "Buttons & labels", description: "Everything else" },
];

export const DENSITIES = [
  { value: "compact", label: "Compact" },
  { value: "comfortable", label: "Comfortable" },
  { value: "large", label: "Large" },
];

export const MOTION = [
  { value: "follow", label: "Follow device" },
  { value: "on", label: "On" },
  { value: "off", label: "Off" },
];

export const PRODUCT_TILES = [
  { value: "text", label: "Text only" },
  { value: "pictures", label: "Pictures when available" },
];

export const NAME_LINES = [
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "full", label: "Full" },
];

export const SPEED_TICKS = ["0.5×", "1×", "1.5×", "2×"];

export const UNDO_WINDOWS = [5, 10, 20, 30].map((seconds) => ({ value: String(seconds), label: `${seconds} seconds` }));
