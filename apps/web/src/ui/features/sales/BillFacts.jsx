import { format } from "date-fns";
import cx from "../../../lib/cx";
import { formatAmount, formatPercent } from "../../../lib/format";
import { sumBy } from "../../../lib/math";
import { billProfit } from "./billFigures";

export default function BillFacts({ sale }) {
  const paid = sumBy(sale.payments.filter((payment) => payment.method !== "credit"), (payment) => payment.amount);
  const profit = billProfit(sale);
  const facts = [
    sale.subtotal !== undefined && { label: "Subtotal", value: formatAmount(sale.subtotal) },
    sale.discount > 0 && { label: "Discount", value: formatAmount(-sale.discount), tone: "text-success-text" },
    { label: "Total", value: formatAmount(sale.total), strong: true },
    { label: "Paid", value: formatAmount(paid) },
    sale.due > 0 && {
      label: sale.dueDate ? `Due by ${format(new Date(sale.dueDate), "d MMM")}` : "Due",
      value: formatAmount(sale.due),
      tone: "font-semibold text-warning-text",
    },
    { label: "Profit", value: `${formatAmount(profit)} · ${formatPercent(sale.total ? (profit / sale.total) * 100 : 0)}` },
  ].filter(Boolean);

  return (
    <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 border-t pt-2.5 font-sans text-[calc(13px*var(--fs-ui))] leading-[calc(18px*var(--fs-ui))]">
      {facts.map((fact) => (
        <div key={fact.label} className="contents">
          <dt className={fact.strong ? "font-semibold text-text" : "text-text-muted"}>{fact.label}</dt>
          <dd className={cx("m-0 text-right tabular-nums text-text", fact.strong && "font-semibold", fact.tone)}>{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
