import { createId } from "@orderup/sync";
import { heldLoaded } from "../../features/sales/salesSlice";
import { runCommand } from "../commands";
import { itemToProduct } from "../inventory/products";
import { toPaisa, toRupees } from "../money";
import { defineReadModel } from "../readModels";
import { adjustmentToColumns, columnsToAdjustment } from "./adjustments";

const toEntry = (held, lines, products, partyName) => ({
  id: held.id,
  createdAt: held.createdAt,
  billType: held.kind,
  customerId: held.partyId ?? null,
  partyName: partyName ?? null,
  priceList: held.priceTier,
  termsDays: held.termsDays ?? 0,
  billDiscount: columnsToAdjustment(held),
  credit: held.creditAmount ? { amount: toRupees(held.creditAmount), number: held.creditNumber } : null,
  total: toRupees(held.total),
  selectedId: null,
  items: lines
    .filter((line) => products.has(line.itemId))
    .map((line) => ({ ...products.get(line.itemId), quantity: line.quantity, packSize: line.packSize, discount: columnsToAdjustment(line), priceOverride: line.priceOverride === null ? null : toRupees(line.priceOverride), flash: 0 })),
});

defineReadModel({
  name: "held sales",
  tables: ["held_sales", "held_sale_lines", "items", "parties"],
  loaded: heldLoaded,
  async load(engine) {
    const [held, lines, items, parties] = await Promise.all([
      engine.rows("held_sales", { orderBy: [["createdAt", "desc"]] }),
      engine.rows("held_sale_lines", { orderBy: [["position", "asc"]] }),
      engine.rows("items", { includeDeleted: true }),
      engine.query("SELECT id, name FROM parties"),
    ]);
    const products = new Map(items.map((item) => [item.id, itemToProduct(item, { categoryName: "", onHand: 0 })]));
    const partyNames = new Map(parties.map((party) => [party.id, party.name]));
    return held.map((entry) => toEntry(entry, lines.filter((line) => line.heldSaleId === entry.id), products, partyNames.get(entry.partyId)));
  },
});

const saveEntry = async (engine, entry) => {
  await engine.insert("held_sales", {
    id: entry.id,
    kind: entry.billType,
    partyId: entry.customerId ?? null,
    priceTier: entry.priceList === "retail" ? "retail" : "wholesale",
    termsDays: entry.termsDays ?? null,
    ...adjustmentToColumns(entry.billDiscount),
    creditAmount: entry.credit ? toPaisa(entry.credit.amount) : null,
    creditNumber: entry.credit?.number ? String(entry.credit.number) : null,
    total: toPaisa(entry.total),
  });
  for (const [position, item] of entry.items.entries()) {
    await engine.insert("held_sale_lines", {
      heldSaleId: entry.id,
      itemId: item.id,
      quantity: item.quantity,
      packSize: item.packSize ?? 1,
      ...adjustmentToColumns(item.discount),
      priceOverride: item.priceOverride === null || item.priceOverride === undefined ? null : toPaisa(item.priceOverride),
      position,
    });
  }
};

export const heldSaved = (snapshot) => () => {
  const entry = { ...snapshot, id: createId(), createdAt: new Date().toISOString() };
  runCommand((engine) => saveEntry(engine, entry));
  return entry;
};

export const heldRemoved = (id) => () => runCommand((engine) => engine.remove("held_sales", id));

export const heldRestored = (entry) => () => runCommand((engine) => engine.restore("held_sales", entry.id));
