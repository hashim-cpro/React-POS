import { partyBalances, peekDocumentNumber } from "@orderup/books";
import { salesLoaded } from "../../features/sales/salesSlice";
import { deviceId } from "../device";
import { defineReadModel } from "../readModels";
import { returnToLegacy, saleToLegacy } from "./bills";
import { partyToLegacy } from "./parties";

const ACTIVE = "status = 'posted' AND id NOT IN (SELECT sourceId FROM reversals WHERE status != 'rejected')";

const COLLECTED = `
  SELECT a.targetId, p.id, p.methodId, a.amount, p.createdAt FROM payment_allocations a JOIN payments p ON p.id = a.paymentId
  WHERE a.targetTable = 'sales' AND p.status = 'posted' AND p.id NOT IN (SELECT sourceId FROM reversals WHERE status != 'rejected')`;

const groupBy = (rows, key) => rows.reduce((groups, row) => groups.set(row[key], [...(groups.get(row[key]) ?? []), row]), new Map());

export default defineReadModel({
  name: "sales",
  tables: ["sales", "sale_lines", "sale_tenders", "sale_returns", "sale_return_lines", "payments", "payment_allocations", "reversals", "parties", "voucher_lines", "items", "number_series", "devices"],
  loaded: salesLoaded,
  async load(engine) {
    const [sales, saleLines, tenders, returns, returnLines, collected, parties, balances, items, numbering] = await Promise.all([
      engine.query(`SELECT * FROM sales WHERE ${ACTIVE} ORDER BY createdAt DESC`),
      engine.query("SELECT * FROM sale_lines ORDER BY position"),
      engine.query("SELECT * FROM sale_tenders"),
      engine.query(`SELECT * FROM sale_returns WHERE ${ACTIVE} ORDER BY createdAt DESC`),
      engine.query("SELECT * FROM sale_return_lines ORDER BY position"),
      engine.query(COLLECTED),
      engine.rows("parties"),
      partyBalances(engine),
      engine.query("SELECT id, name FROM items"),
      peekDocumentNumber(engine, deviceId(), "sales"),
    ]);
    const names = new Map(items.map((item) => [item.id, item.name]));
    const partyNames = new Map(parties.map((party) => [party.id, party.name]));
    const linesBySale = groupBy(saleLines, "saleId");
    const tendersBySale = groupBy(tenders, "saleId");
    const collectedBySale = groupBy(collected, "targetId");
    const linesByReturn = groupBy(returnLines, "returnId");
    const saleById = new Map(sales.map((sale) => [sale.id, sale]));
    const bills = [
      ...sales.map((sale) =>
        saleToLegacy({ sale, lines: linesBySale.get(sale.id) ?? [], tenders: tendersBySale.get(sale.id) ?? [], collected: collectedBySale.get(sale.id) ?? [], partyName: partyNames.get(sale.partyId), names })
      ),
      ...returns.map((saleReturn) =>
        returnToLegacy({ saleReturn, lines: linesByReturn.get(saleReturn.id) ?? [], original: saleById.get(saleReturn.saleId), partyName: partyNames.get(saleReturn.partyId), names })
      ),
    ].sort((first, second) => second.date.localeCompare(first.date));
    return {
      sales: bills,
      parties: parties.map((party) => partyToLegacy(party, balances.get(party.id) ?? 0)),
      numbering,
    };
  },
});
