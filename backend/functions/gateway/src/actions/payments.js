import { requireCapability } from "../access.js";
import { recordAudit } from "../audit.js";
import { fail, required } from "../failure.js";
import { parseList } from "../json.js";

const roundMoney = (value) => Math.round(value * 100) / 100;

const storeSale = async ({ rows }, storeId, saleId) => {
  const sale = required(await rows.get("sales", saleId), "sale_not_found");
  if (sale.storeId !== storeId) fail("sale_not_found", 404);
  return sale;
};

const savePayments = async (server, actorId, sale, payments, due, balanceChange, action) => {
  await server.rows.update("sales", sale.$id, { payments: JSON.stringify(payments), due });
  if (sale.partyId) await server.rows.adjust("parties", sale.partyId, "balance", balanceChange);
  await recordAudit(server, { storeId: sale.storeId, actorId, action: "action", tableId: "sales", rowId: sale.$id, data: { action, due, payments } });
  return { saleId: sale.$id, due };
};

const alreadyDone = (sale) => ({ saleId: sale.$id, due: sale.due ?? 0, repeated: true });

export const recordPayment = async (context, { storeId, saleId, amount, method = "cash", requestId }) => {
  await requireCapability(context, storeId, "sales_create");
  const sale = await storeSale(context.server, storeId, saleId);
  const value = roundMoney(Number(amount));
  if (!(value > 0)) fail("invalid_amount");
  const recorded = parseList(sale.payments);
  if (requestId && recorded.some((payment) => payment.requestId === requestId)) return alreadyDone(sale);
  const payments = [...recorded, { method, amount: value, date: new Date().toISOString(), ...(requestId ? { requestId } : {}) }];
  return savePayments(context.server, context.actorId, sale, payments, roundMoney(Math.max(0, (sale.due ?? 0) - value)), -value, "recordPayment");
};

export const reversePayment = async (context, { storeId, saleId, expectedPayments }) => {
  await requireCapability(context, storeId, "sales_void");
  const sale = await storeSale(context.server, storeId, saleId);
  const payments = parseList(sale.payments);
  if (expectedPayments != null && payments.length !== expectedPayments) return alreadyDone(sale);
  const last = payments.pop() ?? fail("no_payment_to_reverse");
  return savePayments(context.server, context.actorId, sale, payments, roundMoney((sale.due ?? 0) + last.amount), last.amount, "reversePayment");
};
