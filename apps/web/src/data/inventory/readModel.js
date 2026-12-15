import { stockLevels } from "@orderup/books";
import { inventoryLoaded } from "../../features/inventory/inventorySlice";
import { STOCK_REASON_LABELS } from "../../features/inventory/stockReasons";
import { defineReadModel } from "../readModels";
import { CUSTOM_VALUE_TABLES, readCustomValues } from "../workspace/customValues";
import { itemToProduct } from "./products";

const MOVES_KEPT = 2000;

const MANUAL_MOVES = `
  SELECT m.id, m.itemId, m.quantity, m.date, m.createdAt, m.sourceId, a.reason, i.name
  FROM stock_movements m
  JOIN stock_adjustments a ON a.id = m.sourceId
  LEFT JOIN items i ON i.id = m.itemId
  WHERE a.id NOT IN (SELECT sourceId FROM reversals WHERE status != 'rejected')
  ORDER BY m.createdAt DESC, m.id DESC
  LIMIT ${MOVES_KEPT}`;

const BALANCES_BEFORE = `
  SELECT itemId, SUM(quantity) AS onHand FROM stock_movements WHERE createdAt < ? GROUP BY itemId`;

const withRunningStock = async (engine, moves) => {
  const oldest = moves.at(-1)?.createdAt;
  const before = new Map(oldest ? (await engine.query(BALANCES_BEFORE, [oldest])).map((row) => [row.itemId, row.onHand]) : []);
  return [...moves]
    .reverse()
    .map((move) => {
      const previous = before.get(move.itemId) ?? 0;
      before.set(move.itemId, previous + move.quantity);
      return { id: move.id, sourceId: move.sourceId, productId: move.itemId, name: move.name ?? "", delta: move.quantity, before: previous, reason: STOCK_REASON_LABELS[move.reason] ?? move.reason, date: move.createdAt };
    })
    .reverse();
};

export default defineReadModel({
  name: "inventory",
  tables: ["items", "categories", "stock_movements", "stock_adjustments", "reversals", ...CUSTOM_VALUE_TABLES],
  loaded: inventoryLoaded,
  async load(engine) {
    const [items, categories, levels, moves, custom] = await Promise.all([
      engine.rows("items"),
      engine.rows("categories"),
      stockLevels(engine),
      engine.query(MANUAL_MOVES),
      readCustomValues(engine),
    ]);
    const categoryNames = new Map(categories.map((category) => [category.id, category.name]));
    return {
      products: items.map((item) => ({ ...itemToProduct(item, { categoryName: categoryNames.get(item.categoryId), onHand: levels.get(item.id) ?? 0 }), custom: custom[item.id] ?? {} })),
      moves: await withRunningStock(engine, moves),
    };
  },
});
