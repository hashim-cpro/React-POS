import { nextDocumentNumber, post, reverse } from "@orderup/books";
import { createId } from "@orderup/sync";
import { normalizeLines } from "../../features/purchases/purchaseBill";
import { actor, runCommand } from "../commands";
import { toPaisa, today } from "../money";
import { purchaseDocument } from "./documents";

const supplierFor = async (engine, name) => {
  const wanted = name.trim();
  const existing = (await engine.rows("parties")).find((party) => party.name.toLowerCase() === wanted.toLowerCase());
  if (existing) {
    if (!existing.isSupplier) await engine.update("parties", existing.id, { isSupplier: true });
    return existing;
  }
  return engine.insert("parties", { name: wanted || "Unknown supplier", isCustomer: false, isSupplier: true });
};

const receiveItems = async (engine, lines) =>
  Promise.all(
    lines.map(async (line) => {
      const item = line.productId ? await engine.get("items", line.productId) : null;
      const prices = { purchasePrice: toPaisa(line.cost), salePrice: toPaisa(line.sellPrice) };
      if (!item) {
        const created = await engine.insert("items", { name: line.name, ...prices });
        return { ...line, productId: created.id, previous: null };
      }
      const previous = { purchasePrice: item.purchasePrice, salePrice: item.salePrice };
      if (previous.purchasePrice !== prices.purchasePrice || (line.sellPrice && previous.salePrice !== prices.salePrice)) {
        await engine.update("items", item.id, line.sellPrice ? prices : { purchasePrice: prices.purchasePrice });
      }
      return { ...line, productId: item.id, previous };
    })
  );

const received = new Map();

export const saveBill = ({ updatedAt, ...draft }) => (dispatch, getState) => {
  const id = createId();
  const who = actor(getState());
  const lines = normalizeLines(draft.lines);
  runCommand(async (engine) => {
    const supplier = await supplierFor(engine, draft.supplier);
    const receivedLines = await receiveItems(engine, lines);
    received.set(id, receivedLines);
    const number = await nextDocumentNumber(engine, who.deviceId, "purchases");
    await post(engine, purchaseDocument({ id, number, draft, supplier, lines: receivedLines }), who.postedBy);
  });
  return { ...draft, id, lines, total: lines.reduce((sum, line) => sum + line.quantity * line.cost, 0) + (Number(draft.freight) || 0) };
};

export const undoBill = (bill) => (dispatch, getState) => {
  const who = actor(getState());
  return runCommand(async (engine) => {
    await reverse(engine, { table: "purchases", id: bill.id, reason: "Undone", date: today(), ...who });
    for (const line of received.get(bill.id) ?? []) if (line.previous) await engine.update("items", line.productId, line.previous);
    received.delete(bill.id);
  });
};
