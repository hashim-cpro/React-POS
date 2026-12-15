import { averageCosts, claimDocumentNumber, nextDocumentNumber, post, recordPayment as recordPartyPayment, reverse } from "@orderup/books";
import { DOCUMENT_PREFIXES, formatDocumentNumber } from "@orderup/domain";
import { createId } from "@orderup/sync";
import { billCleared, selectCart, selectCartLines, selectCartSummary, selectCustomer } from "../../features/sales/cartSlice";
import { numberClaimed, selectNumbering } from "../../features/sales/salesSlice";
import { actor, runCommand } from "../commands";
import { toPaisa, today } from "../money";
import { returnToLegacy, saleToLegacy } from "./bills";
import { buildReturnDocument, buildSaleDocument } from "./documents";
import { methodIdFor } from "./methods";
import { legacyToParty } from "./parties";

const paymentsBySale = new Map();

const claimNumber = (dispatch, getState) => {
  const { devicePrefix, next } = selectNumbering(getState());
  dispatch(numberClaimed());
  return { number: formatDocumentNumber(DOCUMENT_PREFIXES.sales, devicePrefix, next), sequence: next };
};

const costsFor = (engine, lines) => averageCosts(engine, [...new Set(lines.map((line) => line.id))]);

const legacyNames = (lines) => new Map(lines.map((line) => [line.id, line.name]));

export const checkout = ({ payments }) => (dispatch, getState) => {
  const state = getState();
  const cart = selectCart(state);
  const summary = { ...selectCartSummary(state), lines: selectCartLines(state) };
  const customer = selectCustomer(state);
  const who = actor(state);
  const id = createId();
  const { number, sequence } = claimNumber(dispatch, getState);
  const draft = { id, number, date: today(), cart, summary, customer, payments };
  const preview = buildSaleDocument({ ...draft, costs: new Map() });
  dispatch(billCleared());
  runCommand(async (engine) => {
    const document = buildSaleDocument({ ...draft, costs: await costsFor(engine, summary.lines) });
    await claimDocumentNumber(engine, who.deviceId, "sales", sequence);
    await post(engine, document, who.postedBy);
  });
  return {
    ...saleToLegacy({ sale: { ...preview.header, createdAt: new Date().toISOString() }, lines: preview.lines, tenders: preview.tenders, collected: [], partyName: customer?.name, names: legacyNames(summary.lines) }),
    previousBalance: customer?.balance ?? 0,
  };
};

export const voidSale = (sale) => (dispatch, getState) => {
  const who = actor(getState());
  return runCommand((engine) => reverse(engine, { table: sale.type === "return" ? "sale_returns" : "sales", id: sale.id, reason: "Undone at the till", date: today(), ...who }));
};

export const recordReturn = ({ sale, lines, method }) => (dispatch, getState) => {
  const who = actor(getState());
  const id = createId();
  const number = `${DOCUMENT_PREFIXES.sale_returns}-pending`;
  const preview = buildReturnDocument({ id, number, date: today(), sale, lines, method, costs: new Map() });
  runCommand(async (engine) => {
    const document = buildReturnDocument({ id, number: await nextDocumentNumber(engine, who.deviceId, "sale_returns"), date: today(), sale, lines, method, costs: await costsFor(engine, lines) });
    await post(engine, document, who.postedBy);
  });
  return returnToLegacy({ saleReturn: { ...preview.header, createdAt: new Date().toISOString() }, lines: preview.lines, original: sale ? { number: sale.number, kind: sale.billType } : null, partyName: sale?.partyName, names: legacyNames(lines) });
};

export const recordPayment = (sale, amount, method = "cash") => (dispatch, getState) => {
  const who = actor(getState());
  return runCommand(async (engine) => {
    const { payment } = await recordPartyPayment(engine, {
      direction: "received",
      partyId: sale.partyId,
      methodId: methodIdFor(method),
      amount: toPaisa(amount),
      date: today(),
      chosen: [{ targetTable: "sales", targetId: sale.id }],
      ...who,
    });
    paymentsBySale.set(sale.id, payment.id);
  });
};

export const paymentUndone = (sale) => (dispatch, getState) => {
  const who = actor(getState());
  return runCommand(async (engine) => {
    const paymentId = paymentsBySale.get(sale.id) ?? sale.payments.findLast((payment) => payment.id)?.id;
    if (paymentId) await reverse(engine, { table: "payments", id: paymentId, reason: "Undone", date: today(), ...who });
    paymentsBySale.delete(sale.id);
  });
};

export const partyAdded = (party) => () => {
  const id = createId();
  runCommand((engine) => engine.insert("parties", { id, ...legacyToParty(party) }));
  return { ...party, id, balance: 0 };
};

export const partyUpdated = ({ id, ...party }) => () => runCommand((engine) => engine.update("parties", id, legacyToParty(party)));
