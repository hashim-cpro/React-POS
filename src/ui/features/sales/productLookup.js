export const findByCode = (products, code) => {
  const wanted = code.trim().toLowerCase();
  if (!wanted) return undefined;
  return products.find((product) => [product.barcode, product.sku].some((value) => value && String(value).toLowerCase() === wanted));
};
