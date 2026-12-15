import { useMemo } from "react";
import { appConfig } from "../../../lib/appConfig";
import SummaryCell from "../../components/SummaryCell";
import SummaryStrip from "../../components/SummaryStrip";
import { formatAmount, formatMoney } from "../../../lib/format";
import { sumBy } from "../../../lib/math";
import { grossMargin } from "../../../lib/pricing";
import { queryEquals } from "../views/viewModel";
import { LOW_STOCK_FILTERS, OUT_OF_STOCK_FILTERS, SLOW_MOVER_DAYS, THIN_MARGIN } from "./inventoryList";
import { daysUnsold } from "./inventoryStats";
import { stockStatus } from "./stock";

const inventoryFigures = (products, context) => {
  const priced = products.filter((product) => product.retailPrice > 0);
  const margins = priced.map((product) => grossMargin(product.retailPrice, product.purchaseRate));
  const inStock = products.filter((product) => product.quantity > 0);
  const out = products.filter((product) => stockStatus(product) === "outOfStock");
  const slow = inStock.filter((product) => daysUnsold(product, context) >= SLOW_MOVER_DAYS);
  return {
    costValue: sumBy(inStock, (product) => product.quantity * product.purchaseRate),
    retailValue: sumBy(inStock, (product) => product.quantity * product.retailPrice),
    margin: margins.length ? sumBy(margins, (value) => value) / margins.length : null,
    thin: margins.filter((value) => value < THIN_MARGIN).length,
    low: products.filter((product) => stockStatus(product) === "lowStock").length,
    out: out.length,
    lostPerDay: sumBy(out, (product) => (context.dailyRate[product.id] ?? 0) * product.retailPrice),
    slowCount: slow.length,
    slowValue: sumBy(slow, (product) => product.quantity * product.purchaseRate),
  };
};

const withoutStock = (filters) => filters.filter((filter) => filter.field !== "stock");

export default function InventorySummary({ listView }) {
  const { rows, totalRows, view, actions, context } = listView;
  const figures = useMemo(() => inventoryFigures(rows, context), [rows, context]);
  const filters = view.filters ?? [];
  const stockFilters = filters.filter((filter) => filter.field === "stock");
  const lowOn = queryEquals(stockFilters, LOW_STOCK_FILTERS);
  const outOn = queryEquals(stockFilters, OUT_OF_STOCK_FILTERS);
  const apply = (on, preset) => actions.setFilters([...withoutStock(filters), ...(on ? [] : preset)]);

  return (
    <SummaryStrip label="Inventory figures">
      <SummaryCell label="Products" value={rows.length.toLocaleString("en-US")} context={rows.length === totalRows ? "all products" : `of ${totalRows.toLocaleString("en-US")}`} />
      <SummaryCell label="Stock value at cost" prefix={appConfig.currencySymbol} value={formatAmount(figures.costValue)} context={`retail ${formatMoney(figures.retailValue)}`} />
      <SummaryCell
        label="Average margin"
        value={figures.margin === null ? "—" : `${figures.margin.toFixed(1)}%`}
        tone={figures.margin !== null && figures.margin < THIN_MARGIN ? "warning" : "default"}
        context={`${figures.thin} ${figures.thin === 1 ? "product" : "products"} under ${THIN_MARGIN}%`}
      />
      <SummaryCell label="Low stock" value={figures.low} tone={figures.low ? "warning" : "default"} context="at or under reorder level" selected={lowOn} onClick={() => apply(lowOn, LOW_STOCK_FILTERS)} />
      <SummaryCell
        label="Out of stock"
        value={figures.out}
        tone={figures.out ? "danger" : "default"}
        context={figures.lostPerDay ? `lost sales est. ${formatMoney(figures.lostPerDay)}/day` : "no sales lost"}
        selected={outOn}
        onClick={() => apply(outOn, OUT_OF_STOCK_FILTERS)}
      />
      <SummaryCell
        label="Slow movers"
        prefix={appConfig.currencySymbol}
        value={formatAmount(figures.slowValue)}
        context={`${figures.slowCount} ${figures.slowCount === 1 ? "product" : "products"} · ${SLOW_MOVER_DAYS}+ days unsold`}
      />
    </SummaryStrip>
  );
}
