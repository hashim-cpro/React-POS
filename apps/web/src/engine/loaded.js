import { createAction } from "@reduxjs/toolkit";

export const inventoryLoaded = createAction("engine/inventoryLoaded");
export const salesLoaded = createAction("engine/salesLoaded");
export const heldLoaded = createAction("engine/heldLoaded");
export const purchasesLoaded = createAction("engine/purchasesLoaded");
export const purchaseDraftLoaded = createAction("engine/purchaseDraftLoaded");
export const expensesLoaded = createAction("engine/expensesLoaded");
