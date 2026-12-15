import { createSelector } from "@reduxjs/toolkit";
import { favouriteShortcuts } from "../../app/shortcuts";
import { selectProducts } from "../inventory/inventorySlice";
import { selectSales } from "./salesSlice";

const soldQuantities = (sales) =>
  sales
    .filter((sale) => sale.type !== "return")
    .flatMap((sale) => sale.items)
    .reduce((totals, item) => ({ ...totals, [item.id]: (totals[item.id] ?? 0) + item.quantity }), {});

export const selectFavourites = createSelector([selectProducts, selectSales], (products, sales) => {
  const sold = soldQuantities(sales);
  return [...products]
    .sort((first, second) => (sold[second.id] ?? 0) - (sold[first.id] ?? 0))
    .slice(0, favouriteShortcuts.length);
});
