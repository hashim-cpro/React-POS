import { purchasesLoaded } from "../../features/purchases/purchasesSlice";
import { defineReadModel } from "../readModels";
import { purchaseToLegacy } from "./bills";

const ACTIVE = "status = 'posted' AND id NOT IN (SELECT sourceId FROM reversals WHERE status != 'rejected')";

const COLLECTED = `
  SELECT a.targetId, SUM(a.amount) AS amount FROM payment_allocations a JOIN payments p ON p.id = a.paymentId
  WHERE a.targetTable = 'purchases' AND p.status = 'posted' AND p.id NOT IN (SELECT sourceId FROM reversals WHERE status != 'rejected')
  GROUP BY a.targetId`;

export default defineReadModel({
  name: "purchases",
  tables: ["purchases", "purchase_lines", "payments", "payment_allocations", "reversals", "parties", "items"],
  loaded: purchasesLoaded,
  async load(engine) {
    const [purchases, lines, collected, parties, items] = await Promise.all([
      engine.query(`SELECT * FROM purchases WHERE ${ACTIVE} ORDER BY date DESC, createdAt DESC`),
      engine.query("SELECT * FROM purchase_lines ORDER BY position"),
      engine.query(COLLECTED),
      engine.query("SELECT id, name, isSupplier FROM parties WHERE deletedAt IS NULL"),
      engine.query("SELECT id, name FROM items"),
    ]);
    const names = new Map(items.map((item) => [item.id, item.name]));
    const partyNames = new Map(parties.map((party) => [party.id, party.name]));
    const paidByBill = new Map(collected.map((row) => [row.targetId, row.amount]));
    const linesByBill = lines.reduce((groups, line) => groups.set(line.purchaseId, [...(groups.get(line.purchaseId) ?? []), line]), new Map());
    return {
      bills: purchases.map((purchase) =>
        purchaseToLegacy({ purchase, lines: linesByBill.get(purchase.id) ?? [], collected: paidByBill.get(purchase.id) ?? 0, supplier: partyNames.get(purchase.partyId), names })
      ),
      suppliers: parties.filter((party) => party.isSupplier).map((party) => party.name),
    };
  },
});
