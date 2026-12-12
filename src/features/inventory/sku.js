export default function generateSku(category, products) {
  const prefix = category.slice(0, 2).toUpperCase();
  const year = new Date().getFullYear().toString().slice(-2);
  const used = products
    .filter((product) => product.sku?.startsWith(prefix))
    .map((product) => parseInt(product.sku.slice(2, 6), 10) || 0);
  const next = Math.max(0, ...used) + 1;
  return `${prefix}${String(next).padStart(4, "0")}${year}`;
}
