import { useNavigate } from "react-router-dom";
import Delta from "../../components/Delta";
import Sparkline from "../../components/Sparkline";
import SummaryCell from "../../components/SummaryCell";
import SummaryStrip from "../../components/SummaryStrip";
import { countLabel, formatMoney } from "../../../lib/format";
import FigureMoney from "./FigureMoney";

const withChange = (figure, detail) => (figure.change === null ? detail : `· ${detail}`);

export default function KpiStrip({ data, metric, onMetricChange }) {
  const navigate = useNavigate();
  const { window, kpis } = data;
  const { sales, profit, bills, expenses, credit } = kpis;
  const margin = sales.total ? `${((profit.total / sales.total) * 100).toFixed(1)}% margin` : "no margin yet";
  const average = bills.total ? `avg ${formatMoney(sales.total / bills.total)}` : "no bills yet";

  const cells = [
    {
      key: "sales",
      label: "Net sales",
      value: <FigureMoney value={sales.total} />,
      context: <Delta change={sales.change}>{sales.change === null ? `nothing ${window.compareName} to compare` : window.deltaLabel}</Delta>,
      path: "/sales/history",
      figure: sales,
      compare: true,
    },
    {
      key: "profit",
      label: "Gross profit",
      value: <FigureMoney value={profit.total} />,
      context: <Delta change={profit.change}>{withChange(profit, margin)}</Delta>,
      path: "/sales/history",
      figure: profit,
      compare: true,
    },
    {
      key: "bills",
      label: "Bills",
      value: bills.total.toLocaleString("en-US"),
      context: <Delta change={bills.change}>{withChange(bills, average)}</Delta>,
      path: "/sales/history",
      figure: bills,
      compare: true,
    },
    {
      key: "expenses",
      label: "Expenses",
      value: <FigureMoney value={expenses.total} />,
      context: countLabel(expenses.count, "entry", "entries"),
      path: "/expenses",
      figure: expenses,
    },
    {
      key: "credit",
      label: "Credit due",
      value: <FigureMoney value={credit.total} />,
      tone: credit.overdue.length ? "warning" : "default",
      context: credit.total ? `${countLabel(credit.parties, "party", "parties")} · ${credit.overdue.length} overdue` : "nobody owes you",
      path: "/sales/history",
      figure: credit,
    },
  ];

  const choose = ({ key, path }) => {
    if (key in data.chart && metric !== key) onMetricChange(key);
    else navigate(path);
  };

  return (
    <SummaryStrip label={`Key figures ${window.noun}`}>
      {cells.map((cell) => (
        <SummaryCell
          key={cell.key}
          size="lg"
          label={cell.label}
          value={cell.value}
          tone={cell.tone}
          context={cell.context}
          selected={metric === cell.key}
          onClick={() => choose(cell)}
        >
          <Sparkline values={cell.figure.spark} comparison={cell.compare ? cell.figure.compareSpark : undefined} />
        </SummaryCell>
      ))}
    </SummaryStrip>
  );
}
