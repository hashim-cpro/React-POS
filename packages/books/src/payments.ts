import { allocatePayment, type Payment, type TargetRef } from "@orderup/domain";
import { createId, type Engine } from "@orderup/sync";
import { nextDocumentNumber } from "./numbering.ts";
import { openTargetsOf } from "./openTargets.ts";
import { post } from "./post.ts";

export interface PaymentRequest {
  direction: Payment["direction"];
  partyId: string;
  methodId: string;
  amount: number;
  date: string;
  reference?: string;
  chequeId?: string;
  chosen?: readonly TargetRef[];
  deviceId: string;
  postedBy?: string;
}

export const recordPayment = async (engine: Engine, request: PaymentRequest) => {
  const id = createId();
  const targets = await openTargetsOf(engine, request.partyId);
  const plan = allocatePayment({ paymentId: id, amount: request.amount, targets, ...(request.chosen ? { chosen: request.chosen } : {}) });
  const header: Payment = {
    id,
    number: await nextDocumentNumber(engine, request.deviceId, "payments"),
    date: request.date,
    status: "draft",
    direction: request.direction,
    partyId: request.partyId,
    methodId: request.methodId,
    amount: request.amount,
    reference: request.reference ?? null,
    chequeId: request.chequeId ?? null,
  };
  const result = await post(engine, { table: "payments", header, allocations: plan.allocations }, request.postedBy);
  return { payment: header, allocations: plan.allocations, advance: plan.advance, result };
};
