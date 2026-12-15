import { appConfig } from "../../../lib/appConfig";
import Delta from "../../components/Delta";
import SummaryCell from "../../components/SummaryCell";
import SummaryStrip from "../../components/SummaryStrip";
import { formatAmount } from "../../../lib/format";

export default function ExpensesSummary({ figures, monthName }) {
  const money = { prefix: appConfig.currencySymbol };
  return (
    <SummaryStrip label="Expense figures">
      <SummaryCell
        label={`Spent in ${monthName}`}
        {...money}
        value={formatAmount(figures.spent)}
        selected
        context={
          <Delta change={figures.change} upIsGood={false}>
            {figures.change === null ? "first month on record" : `vs ${figures.previousLabel} at this date`}
          </Delta>
        }
      />
      <SummaryCell label="Net profit" {...money} value={formatAmount(figures.netProfit)} tone={figures.netProfit < 0 ? "danger" : "default"} context="gross profit less expenses" />
      <SummaryCell label="Per day" {...money} value={formatAmount(figures.perDay)} context={`${figures.days} ${figures.days === 1 ? "day" : "days"} so far`} />
      <SummaryCell label="Recurring" {...money} value={formatAmount(figures.recurring)} context={figures.recurringDue ? `${figures.recurringPaid} of ${figures.recurringDue} paid this month` : "nothing repeats yet"} />
      <SummaryCell label="From the drawer" {...money} value={formatAmount(figures.drawer)} context={`${figures.drawerCount} ${figures.drawerCount === 1 ? "entry" : "entries"}`} />
    </SummaryStrip>
  );
}
