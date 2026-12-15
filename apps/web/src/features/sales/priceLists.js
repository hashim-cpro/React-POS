export const PRICE_LISTS = [
  { value: "wholesale", label: "Wholesale", price: (product) => product.wholesalePrice || product.retailPrice },
  { value: "retail", label: "Retail", price: (product) => product.retailPrice },
];

export const PACK_SIZES = [
  { value: 1, label: "pc" },
  { value: 6, label: "ctn 6" },
  { value: 12, label: "ctn 12" },
];

export const listPrice = (product, billType, priceList) =>
  billType === "wholesale" ? (PRICE_LISTS.find((list) => list.value === priceList) ?? PRICE_LISTS[0]).price(product) : product.retailPrice;

export const priceListLabel = (value) => PRICE_LISTS.find((list) => list.value === value)?.label ?? PRICE_LISTS[0].label;
