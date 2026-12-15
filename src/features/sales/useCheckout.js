import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import useToast from "../../hooks/useToast";
import { formatMoney } from "../../lib/format";
import { sumBy } from "../../lib/math";
import { checkout, selectCartSummary, selectCustomer } from "./cartSlice";
import { toCents } from "./lineMath";
import { paymentMethodLabel } from "./paymentMethods";
import { voidSale } from "./salesSlice";

const paymentParts = (sale) => [
  ...sale.payments.filter((payment) => payment.method !== "credit").map((payment) => `${formatMoney(Math.abs(payment.amount))} ${paymentMethodLabel(payment.method).toLowerCase()}`),
  ...(sale.due > 0 ? [`${formatMoney(sale.due)} on account`] : []),
];

const completionMessage = (sale, change) => {
  const verb = sale.total < 0 ? "Refund given" : "Sale completed";
  const parts = paymentParts(sale);
  const amounts = parts.length === 1 ? parts : [formatMoney(Math.abs(sale.total)), ...parts];
  return [verb, ...amounts, ...(change > 0 ? [`change ${formatMoney(change)}`] : [])].join(" · ");
};

export default function useCheckout({ print, pickCustomer, refocus }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const { total, count } = useSelector(selectCartSummary);
  const customer = useSelector(selectCustomer);
  const [paying, setPaying] = useState(false);
  const [method, setMethod] = useState("cash");

  const complete = (payments, change = 0) => {
    const paid = toCents(sumBy(payments.filter((payment) => payment.method !== "credit"), (payment) => payment.amount));
    const sale = dispatch(checkout({ payments, paid }));
    if (!sale) return;
    setPaying(false);
    setMethod("cash");
    print(sale);
    showToast({ message: completionMessage(sale, change), actions: [{ label: "Undo", shortcut: shortcuts.undo, onClick: () => dispatch(voidSale(sale)) }] });
    refocus();
  };

  const chooseMethod = (value) => {
    if (value === "credit" && !customer) pickCustomer(() => setMethod("credit"));
    else setMethod(value);
  };

  const charge = () => {
    if (!count) return false;
    if (total <= 0) {
      complete(total < 0 ? [{ method: "cash", amount: total }] : []);
      return false;
    }
    setPaying(true);
    return true;
  };

  return { paying, method, chooseMethod, charge, complete, back: () => {
      setPaying(false);
      refocus();
    },
  };
}
