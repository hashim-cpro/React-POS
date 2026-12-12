import { formatCurrency } from "./format";

const MIN_SALE_MARGIN = 0.1;
const MIN_LIST_MARGIN = 0.2;
const WHOLESALE_FACTOR = 0.85;

export const unitPrice = (product, billType) =>
  billType === "wholesale" && product.wholesalePrice ? product.wholesalePrice : product.retailPrice;

export const applyDiscount = (price, percent = 0) => Math.max(0, price * (1 - percent / 100));

export const maxDiscountPercent = (price, cost) =>
  price && cost ? Math.max(0, ((price - cost * (1 + MIN_SALE_MARGIN)) / price) * 100) : 0;

export const marginPercent = (price, cost) => (price && cost ? ((price - cost) / cost) * 100 : 0);

export const suggestedPrices = (cost) => {
  const retail = cost * (1 + MIN_LIST_MARGIN);
  return { retail: Math.floor(retail), wholesale: Math.floor(retail * WHOLESALE_FACTOR) };
};

export const priceErrors = ({ purchaseRate, retailPrice, wholesalePrice }) => {
  const minRetail = purchaseRate * (1 + MIN_LIST_MARGIN);
  return [
    retailPrice < minRetail &&
      `Retail price must be at least ${formatCurrency(minRetail)} to keep a ${MIN_LIST_MARGIN * 100}% margin`,
    wholesalePrice <= purchaseRate && "Wholesale price must be greater than the purchase rate",
    wholesalePrice >= retailPrice && "Wholesale price must be less than the retail price",
  ].filter(Boolean);
};
