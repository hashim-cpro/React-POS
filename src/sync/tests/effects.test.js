import { describe, expect, it } from "vitest";
import { applyCreated, applyDeleted } from "../../../backend/functions/gateway/src/effects.js";
import { recordEffects } from "../effects";
import { createRandom } from "./random";

const PRODUCTS = ["p1", "p2", "p3"];
const PARTIES = ["c1", "c2"];

const recordingRows = () => {
  const totals = new Map();
  const adjust = async (table, rowId, column, delta) => {
    if (table === "stores" || !delta) return table === "stores" ? { nextSaleNumber: 1002 } : null;
    const key = `${table}/${rowId}/${column}`;
    totals.set(key, (totals.get(key) ?? 0) + delta);
    return {};
  };
  const get = async (table, rowId) => (table === "products" && PRODUCTS.includes(rowId) ? { $id: rowId, purchaseRate: 3, retailPrice: 5 } : null);
  return { rows: { adjust, get, update: async () => ({}), create: async () => ({ $id: "new" }) }, totals };
};

const predicted = (table, record, sign) => {
  const totals = new Map();
  recordEffects(table, record, sign).deltas.forEach(({ table: target, rowId, column, delta }) => {
    const key = `${target}/${rowId}/${column}`;
    totals.set(key, (totals.get(key) ?? 0) + delta);
  });
  return totals;
};

const serverRow = (record) =>
  Object.fromEntries(Object.entries({ ...record, storeId: "s1" }).map(([key, value]) => [key, typeof value === "object" && value !== null ? JSON.stringify(value) : value]));

const actual = async (table, record, sign) => {
  const { rows, totals } = recordingRows();
  if (sign > 0) await applyCreated(rows, table, serverRow(record), "u1");
  else await applyDeleted(rows, table, serverRow(record));
  return new Map([...totals].filter(([, value]) => value));
};

const randomSale = (random) => {
  const isReturn = random.chance(0.3);
  const items = Array.from({ length: 1 + random.int(4) }, () => {
    const id = random.pick(PRODUCTS);
    const quantity = (1 + random.int(5)) * (isReturn ? -1 : 1);
    return random.chance(0.5) ? { id, quantity } : { productId: id, id: `line-${random.int(99)}`, quantity };
  });
  const party = random.chance(0.6) ? { partyId: random.pick(PARTIES), balanceDelta: random.int(50) - 10 } : {};
  return { type: isReturn ? "return" : "sale", items, ...party };
};

const randomMove = (random) => ({ productId: random.pick(PRODUCTS), delta: random.int(21) - 10 });

const randomPurchase = (random) => ({ lines: Array.from({ length: 1 + random.int(4) }, () => ({ productId: random.pick(PRODUCTS), quantity: 1 + random.int(9), cost: 3, sellPrice: 5 })) });

const CASES = [
  ["sales", randomSale],
  ["stock_moves", randomMove],
  ["purchases", randomPurchase],
];

const SEEDS = Array.from({ length: 60 }, (_, index) => index + 1);

describe("client predictions match the gateway", () => {
  CASES.forEach(([table, generate]) => {
    it.each(SEEDS)(`${table} create and delete (seed %i)`, async (seed) => {
      const record = generate(createRandom(seed));
      expect(predicted(table, record, 1)).toEqual(await actual(table, record, 1));
      expect(predicted(table, record, -1)).toEqual(await actual(table, record, -1));
    });
  });

  it("predicts nothing for tables without server effects", () => {
    expect(recordEffects("expenses", { amount: 5 }, 1).deltas).toEqual([]);
    expect(recordEffects("products", { quantity: 5 }, 1).deltas).toEqual([]);
  });
});
