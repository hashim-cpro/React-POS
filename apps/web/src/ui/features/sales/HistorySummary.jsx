import SummaryCell from "../../components/SummaryCell";
import SummaryStrip from "../../components/SummaryStrip";
import { appConfig } from "../../../lib/appConfig";
import { countLabel, formatAmount, formatMoney, formatPercent } from "../../../lib/format";
import { sumBy, unique } from "../../../lib/math";
import { billProfit, isReturn } from "./billFigures";
import { itemCount } from "./billItems";

const hasFilter = (view, field, value) => (view.filters ?? []).some((filter) => filter.field === field && [filter.value].flat().includes(value));

export default function HistorySummary({ listView }) {
  const { rows, view, actions } = listView;
  const sales = rows.filter((sale) => !isReturn(sale));
  const refunds = rows.filter(isReturn);
  const credit = sales.filter((sale) => sale.due > 0);
  const net = sumBy(rows, (sale) => sale.total);
  const profit = sumBy(rows, billProfit);
  const refunded = sumBy(refunds, (sale) => -sale.total);
  const products = unique(sales.flatMap((sale) => sale.items.map((item) => item.id))).length;

  const toggle = (field, value) =>
    hasFilter(view, field, value)
      ? actions.setFilters((view.filters ?? []).filter((filter) => filter.field !== field))
      : actions.upsertFilter({ field, op: "in", value: [value] });

  return (
    <SummaryStrip label="Totals for the bills in view">
      <SummaryCell label="Net sales" prefix={appConfig.currencySymbol} value={formatAmount(net)} context={`${countLabel(new Set(rows.map((sale) => sale.date.slice(0, 10))).size, "day")} in view`} />
      <SummaryCell label="Bills" value={sales.length.toLocaleString("en-US")} context={`average ${formatMoney(sales.length ? sumBy(sales, (sale) => sale.total) / sales.length : 0)}`} />
      <SummaryCell label="Gross profit" prefix={appConfig.currencySymbol} value={formatAmount(profit)} context={`${formatPercent(net ? (profit / net) * 100 : 0)} margin`} />
      <SummaryCell
        label="Credit given"
        prefix={appConfig.currencySymbol}
        value={formatAmount(sumBy(credit, (sale) => sale.due))}
        tone={credit.length ? "warning" : "default"}
        context={`${countLabel(credit.length, "bill")} · ${countLabel(unique(credit.map((sale) => sale.partyId)).length, "party", "parties")}`}
        selected={hasFilter(view, "payment", "Credit due")}
        onClick={() => toggle("payment", "Credit due")}
      />
      <SummaryCell
        label="Refunds"
        prefix={`−${appConfig.currencySymbol}`}
        value={formatAmount(refunded)}
        tone={refunds.length ? "danger" : "default"}
        context={countLabel(refunds.length, "bill")}
        selected={hasFilter(view, "type", "Return")}
        onClick={() => toggle("type", "Return")}
      />
      <SummaryCell label="Items sold" value={sumBy(sales, (sale) => itemCount(sale.items)).toLocaleString("en-US")} context={countLabel(products, "product")} />
    </SummaryStrip>
  );
}
