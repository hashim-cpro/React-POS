export const TEXT_SIZES = [
  { value: "default", label: "Default" },
  { value: "large", label: "Large" },
  { value: "larger", label: "Larger" },
  { value: "largest", label: "Largest" },
];

export const AREA_SIZES = [{ value: "auto", label: "Same as overall" }, ...TEXT_SIZES];

export const TEXT_AREA_LABELS = {
  product: "Product names",
  table: "Tables and lists",
  cart: "Cart and totals",
  ui: "Buttons and labels",
};

export const DENSITIES = [
  { value: "auto", label: "Auto" },
  { value: "compact", label: "Compact" },
  { value: "comfortable", label: "Comfortable" },
  { value: "large", label: "Large" },
];

export const MOTION = [
  { value: "follow", label: "Follow device" },
  { value: "on", label: "On" },
  { value: "off", label: "Off" },
];
