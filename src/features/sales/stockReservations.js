import { sumBy } from "../../lib/math";

const reservedItems = (cartItems, held) => [...cartItems, ...held.flatMap((entry) => entry.items ?? [])];

export const reservedQuantity = (cartItems, held, productId) =>
  sumBy(reservedItems(cartItems, held).filter((item) => item.id === productId), (item) => item.quantity);

export const withReservations = (product, cartItems, held) => ({
  ...product,
  quantity: (product.quantity ?? 0) - reservedQuantity(cartItems, held, product.id),
});
