const SIZE_PATTERN =
  /\s+((?:\d+(?:[.,]\d+)?\s?(?:kg|g|mg|l|ltr|ml|cl|oz|lbs?|pcs?|pack|bags?|cm|mm|m))|(?:tray|pack|box) of \d+)$/i;

export const productSize = (name = "") => name.match(SIZE_PATTERN)?.[1] ?? "";
