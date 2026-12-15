import { assertQuantity } from "../money/quantity.ts";
import { divideRounded, multiplyDivideRounded } from "../money/rounding.ts";
import type { StockMovement } from "../types/ledger.ts";

interface CostState {
  quantity: number;
  value: number;
  lastAverage: number;
}

const apply = (state: CostState, movement: Pick<StockMovement, "quantity" | "unitCost">): CostState => {
  const change = assertQuantity(movement.quantity);
  const quantity = state.quantity + change;
  if (quantity <= 0) return { quantity, value: 0, lastAverage: state.lastAverage };
  const value =
    change > 0 ? (state.quantity > 0 ? state.value : 0) + Math.min(change, quantity) * movement.unitCost : state.value - multiplyDivideRounded(state.value, -change, state.quantity);
  return { quantity, value, lastAverage: divideRounded(value, quantity) };
};

export const averageCost = (movements: readonly Pick<StockMovement, "quantity" | "unitCost" | "date">[]): number =>
  [...movements].sort((first, second) => first.date.localeCompare(second.date)).reduce(apply, { quantity: 0, value: 0, lastAverage: 0 }).lastAverage;

export const quantityOnHand = (movements: readonly Pick<StockMovement, "quantity">[]): number => movements.reduce((total, movement) => total + assertQuantity(movement.quantity), 0);
