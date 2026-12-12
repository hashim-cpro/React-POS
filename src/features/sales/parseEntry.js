const DISCOUNT = /^(\d+(?:\.\d+)?)%$/;
const QUANTITY = /^(\d+)\*\s*(.*)$/;

export default function parseEntry(input) {
  const text = input.trim();
  const discount = text.match(DISCOUNT);
  if (discount) return { discount: Number(discount[1]), quantity: 1, text: "" };
  const quantity = text.match(QUANTITY);
  return quantity ? { quantity: Number(quantity[1]), text: quantity[2] } : { quantity: 1, text };
}
