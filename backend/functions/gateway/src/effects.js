import { parseList } from "./json.js";
import { rowPermissions } from "./policy.js";

const moveStock = (rows, productId, delta) => productId && rows.adjust("products", productId, "quantity", delta);

const saleItemProduct = (item) => item.productId ?? item.id;

const applySale = async (rows, sale, sign) => {
  await Promise.all(parseList(sale.items).map((item) => moveStock(rows, saleItemProduct(item), -sign * (Number(item.quantity) || 0))));
  if (sale.partyId) await rows.adjust("parties", sale.partyId, "balance", sign * (Number(sale.balanceDelta) || 0));
};

const nextSaleNumber = async (rows, storeId) => {
  const store = await rows.adjust("stores", storeId, "nextSaleNumber", 1);
  return store ? store.nextSaleNumber - 1 : null;
};

const newProduct = (rows, purchase, line, actorId) =>
  rows.create(
    "products",
    {
      storeId: purchase.storeId,
      name: line.name,
      purchaseRate: Number(line.cost) || 0,
      retailPrice: Number(line.sellPrice) || 0,
      wholesalePrice: Number(line.sellPrice) || 0,
      quantity: 0,
      createdBy: actorId,
    },
    rowPermissions("products", purchase.storeId)
  );

const receiveLine = async (rows, purchase, line, actorId) => {
  const existing = line.productId ? await rows.get("products", line.productId) : null;
  const product = existing ?? (await newProduct(rows, purchase, line, actorId));
  const cost = Number(line.cost) || 0;
  const sellPrice = Number(line.sellPrice) || product.retailPrice;
  await moveStock(rows, product.$id, Number(line.quantity) || 0);
  if (existing && (existing.purchaseRate !== cost || existing.retailPrice !== sellPrice)) {
    await rows.update("products", product.$id, { purchaseRate: cost, retailPrice: sellPrice });
  }
  return {
    ...line,
    productId: product.$id,
    previousCost: existing ? existing.purchaseRate : null,
    previousSellPrice: existing ? existing.retailPrice : null,
  };
};

const returnLine = async (rows, line) => {
  await moveStock(rows, line.productId, -(Number(line.quantity) || 0));
  if (line.previousCost != null) {
    await rows.update("products", line.productId, { purchaseRate: line.previousCost, retailPrice: line.previousSellPrice }).catch(() => null);
  }
};

const created = {
  sales: async (rows, sale) => {
    await applySale(rows, sale, 1);
    return { number: await nextSaleNumber(rows, sale.storeId) };
  },
  purchases: async (rows, purchase, actorId) => {
    const lines = [];
    for (const line of parseList(purchase.lines)) lines.push(await receiveLine(rows, purchase, line, actorId));
    return { lines: JSON.stringify(lines) };
  },
  stock_moves: async (rows, move) => {
    await moveStock(rows, move.productId, Number(move.delta) || 0);
    return {};
  },
};

const deleted = {
  sales: (rows, sale) => applySale(rows, sale, -1),
  purchases: (rows, purchase) => Promise.all(parseList(purchase.lines).map((line) => returnLine(rows, line))),
  stock_moves: (rows, move) => moveStock(rows, move.productId, -(Number(move.delta) || 0)),
};

export const applyCreated = async (rows, tableId, row, actorId) => (created[tableId] ? created[tableId](rows, row, actorId) : {});

export const applyDeleted = async (rows, tableId, row) => deleted[tableId]?.(rows, row);
