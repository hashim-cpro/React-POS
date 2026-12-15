import { movementIdFor } from "../ids.ts";
import { optional } from "../optional.ts";
import type { MovementReason, StockMovement } from "../types/ledger.ts";
import type { Optional } from "../types/rows.ts";

export interface MovementDraft {
  itemId: string;
  locationId: string;
  quantity: number;
  unitCost: number;
  reason: MovementReason;
  lineId?: Optional<string>;
}

export interface MovementSource {
  table: string;
  id: string;
  date: string;
}

export const buildMovements = (source: MovementSource, drafts: readonly MovementDraft[]): StockMovement[] =>
  drafts
    .filter((draft) => draft.quantity !== 0)
    .map((draft, index) => ({
      id: movementIdFor(source.id, index + 1),
      itemId: draft.itemId,
      locationId: draft.locationId,
      quantity: draft.quantity,
      unitCost: draft.unitCost,
      reason: draft.reason,
      sourceTable: source.table,
      sourceId: source.id,
      date: source.date,
      ...optional("lineId", draft.lineId),
    }));
