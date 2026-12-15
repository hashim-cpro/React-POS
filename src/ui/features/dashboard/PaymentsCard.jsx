import { Fragment } from "react";
import Card from "../../components/Card";
import Money from "../../components/Money";
import { formatAmount, formatPercent } from "../../../lib/format";
import { themeColor } from "../../theme/tokens";
import { paymentMethodLabel } from "../sales/paymentMethods";

const METHOD_COLORS = { cash: "chart-1", card: "chart-2", credit: "chart-3", mobile: "chart-4", bank: "chart-5" };

const colorOf = (method) => themeColor(METHOD_COLORS[method] ?? "chart-6");

const SUM_ROW = "font-sans text-body-sm text-text-muted";
const SUM_VALUE = "text-right font-sans text-body-sm tabular-nums text-text";

export default function PaymentsCard({ payments, cashSales, paidOut }) {
  return (
    <Card padding="none" className="px-[18px] py-4">
      <h2 className="mb-3 font-sans text-title-3 text-text">Payments and drawer</h2>
      <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-[5px] bg-surface-sunken">
        {payments.map((payment) => (
          <span key={payment.method} className="block h-full" style={{ width: `${payment.share * 100}%`, background: colorOf(payment.method) }} />
        ))}
      </div>
      <div className="mt-2.5 grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-2.5">
        {payments.map((payment) => (
          <Fragment key={payment.method}>
            <span className="h-2 w-2 rounded-[2px]" style={{ background: colorOf(payment.method) }} aria-hidden="true" />
            <span className="border-t py-[7px] font-sans text-label-sm text-text">{paymentMethodLabel(payment.method)}</span>
            <span className="border-t py-[7px] text-right font-sans text-caption tabular-nums text-text-muted">{formatPercent(payment.share * 100)}</span>
            <span className="min-w-[72px] border-t py-[7px] text-right font-sans text-label-sm tabular-nums text-text">{formatAmount(payment.amount)}</span>
          </Fragment>
        ))}
        {payments.length === 0 && <p className="col-span-4 border-t py-[7px] font-sans text-body-sm text-text-muted">Payments show up here after the first sale.</p>}
      </div>
      <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 border-t pt-2.5">
        <dt className={SUM_ROW}>Cash sales</dt>
        <dd className={SUM_VALUE}>+{formatAmount(cashSales)}</dd>
        <dt className={SUM_ROW}>Paid out</dt>
        <dd className={SUM_VALUE}>
          <Money value={-paidOut} tone="plain" symbol={false} />
        </dd>
        <dt className="font-sans text-body-sm font-semibold text-text">Expected in drawer</dt>
        <dd className={`${SUM_VALUE} font-semibold`}>
          <Money value={cashSales - paidOut} symbolClassName="" />
        </dd>
      </dl>
    </Card>
  );
}
