import { nextDocumentNumber, post, reverse } from "@orderup/books";
import { createId } from "@orderup/sync";
import { SHOP_LOCATION_ID } from "@orderup/backend/seed/system";
import { STOCK_REASON_VALUES } from "../../features/inventory/stockReasons";
import { actor, runCommand } from "../commands";
import { toPaisa, today } from "../money";
import { saveCustomValues } from "../workspace/customValues";
import { productToItemPatch } from "./products";

const categoryIdFor = async (engine, name) => {
  const wanted = (name ?? "").trim();
  if (!wanted) return null;
  const existing = (await engine.rows("categories")).find((category) => category.name.toLowerCase() === wanted.toLowerCase());
  return existing ? existing.id : (await engine.insert("categories", { name: wanted })).id;
};

const withCategory = async (engine, product) =>
  "category" in product ? { ...productToItemPatch(product), categoryId: await categoryIdFor(engine, product.category) } : productToItemPatch(product);

const postAdjustment = (engine, who, { id, lines, reason }) =>
  nextDocumentNumber(engine, who.deviceId, "stock_adjustments").then((number) =>
    post(
      engine,
      {
        table: "stock_adjustments",
        header: { id, number, date: today(), status: "draft", locationId: SHOP_LOCATION_ID, reason },
        lines: lines.map((line, position) => ({ id: `${id}_${position + 1}`, adjustmentId: id, itemId: line.itemId, quantity: line.quantity, unitCost: line.unitCost })),
      },
      who.postedBy
    )
  );

export const productAdded = (product) => (dispatch, getState) => {
  const id = createId();
  const who = actor(getState());
  runCommand(async (engine) => {
    await engine.insert("items", { id, ...(await withCategory(engine, product)) });
    if (product.custom) await saveCustomValues(engine, id, product.custom);
    const opening = Math.round(Number(product.quantity) || 0);
    if (opening > 0) await postAdjustment(engine, who, { id: createId(), reason: "opening", lines: [{ itemId: id, quantity: opening, unitCost: toPaisa(product.purchaseRate) }] });
  });
  return { ...product, id };
};

export const productUpdated = ({ id, quantity, ...changes }) => (dispatch, getState) => {
  const who = actor(getState());
  const current = getState().inventory.products.find((product) => product.id === id);
  return runCommand(async (engine) => {
    await engine.update("items", id, await withCategory(engine, changes));
    if (changes.custom) await saveCustomValues(engine, id, changes.custom);
    const delta = quantity === undefined || !current ? 0 : Math.round(Number(quantity) || 0) - current.quantity;
    if (delta) await postAdjustment(engine, who, { id: createId(), reason: "correction", lines: [{ itemId: id, quantity: delta, unitCost: toPaisa(changes.purchaseRate ?? current.purchaseRate) }] });
  });
};

export const productRemoved = (id) => () => runCommand((engine) => engine.remove("items", id));

export const productRestored = (product) => () => runCommand((engine) => engine.restore("items", product.id));

export const stockMoved = ({ productId, delta, reason, unitCost = 0 }) => (dispatch, getState) => {
  const id = createId();
  const who = actor(getState());
  runCommand((engine) => postAdjustment(engine, who, { id, reason: STOCK_REASON_VALUES[reason] ?? "other", lines: [{ itemId: productId, quantity: delta, unitCost }] }));
  return { id, productId, delta, reason };
};

export const stockMoveUndone = (moveId) => (dispatch, getState) => {
  const who = actor(getState());
  return runCommand((engine) => reverse(engine, { table: "stock_adjustments", id: moveId, reason: "Undone", date: today(), ...who }));
};
