import { averageCost, type StockMovement } from "@orderup/domain";
import type { Engine } from "@orderup/sync";
import { amount, placeholders, text } from "./rows.ts";

export const stockLevels = async (engine: Engine): Promise<Map<string, number>> => {
  const rows = await engine.query("SELECT itemId, SUM(quantity) AS onHand FROM stock_movements GROUP BY itemId");
  return new Map(rows.map((row) => [text(row.itemId), amount(row.onHand)]));
};

export const averageCosts = async (engine: Engine, itemIds: readonly string[]): Promise<Map<string, number>> => {
  if (!itemIds.length) return new Map();
  const movements = (await engine.query(`SELECT * FROM stock_movements WHERE itemId IN (${placeholders(itemIds)})`, itemIds)) as unknown as StockMovement[];
  return new Map(itemIds.map((itemId) => [itemId, averageCost(movements.filter((movement) => movement.itemId === itemId))]));
};
