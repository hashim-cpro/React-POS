const reservedItems = (cartItems, held) => [...cartItems, ...held.flatMap((entry) => entry.items ?? [])];

export const reservedByProduct = (cartItems, held) =>
  reservedItems(cartItems, held).reduce((totals, item) => totals.set(item.id, (totals.get(item.id) ?? 0) + (Number(item.quantity) || 0)), new Map());

export const withReservations = (products, reserved) =>
  reserved.size ? products.map((product) => (reserved.has(product.id) ? { ...product, quantity: (product.quantity ?? 0) - reserved.get(product.id) } : product)) : products;
