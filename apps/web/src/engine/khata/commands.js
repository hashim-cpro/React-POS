import { recordPayment, reverse } from "@orderup/books";
import { actor, runCommand } from "../commands";
import { toPaisa, today } from "../money";
import { methodIdFor } from "../sales/methods";

export const partyPaid = ({ partyId, owedToUs, amount, method, reference }) => (dispatch, getState) => {
  const who = actor(getState());
  return new Promise((resolve) =>
    runCommand(async (engine) => {
      const { payment } = await recordPayment(engine, {
        direction: owedToUs ? "received" : "paid",
        partyId,
        methodId: methodIdFor(method),
        amount: toPaisa(amount),
        date: today(),
        ...(reference ? { reference } : {}),
        ...who,
      });
      resolve(payment.id);
    })
  );
};

export const partyPaymentUndone = (paymentId) => (dispatch, getState) => {
  const who = actor(getState());
  return runCommand((engine) => reverse(engine, { table: "payments", id: paymentId, reason: "Undone", date: today(), ...who }));
};

export const statementChecked = ({ partyId, from, to, claimed, ours }) => (dispatch, getState) => {
  const { postedBy } = actor(getState());
  const claimedBalance = toPaisa(claimed);
  const ourBalance = toPaisa(ours);
  return runCommand((engine) =>
    engine.insert("statement_checks", {
      partyId,
      periodFrom: from,
      periodTo: to,
      claimedBalance,
      ourBalance,
      differenceAmount: claimedBalance - ourBalance,
      status: claimedBalance === ourBalance ? "resolved" : "open",
      checkedBy: postedBy === "local" ? null : postedBy,
    })
  );
};
