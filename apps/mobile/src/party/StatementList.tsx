import type { Statement } from "@orderup/domain";
import { AppText } from "../components/AppText.tsx";
import { ListRow } from "../components/ListRow.tsx";
import { drCr } from "../lib/balance.ts";
import { formatDate } from "../lib/dates.ts";
import { formatPeriodStart } from "../lib/period.ts";
import { entryTitle, movement } from "../lib/statementText.ts";

interface StatementListProps {
  statement: Statement;
}

export const StatementList = ({ statement }: StatementListProps) => (
  <>
    <ListRow title="Opening balance" subtitle={formatPeriodStart(statement.from)} trailing={<AppText variant="title3">{drCr(statement.openingBalance)}</AppText>} />
    {statement.entries.map((entry) => (
      <ListRow
        key={entry.lineId}
        title={entryTitle(entry)}
        subtitle={formatDate(entry.date)}
        trailing={
          <>
            <AppText variant="label" tone={entry.debit > 0 ? "default" : "success"}>
              {movement(entry)}
            </AppText>
            <AppText variant="caption" tone="muted">
              {drCr(entry.runningBalance)}
            </AppText>
          </>
        }
      />
    ))}
    <ListRow title="Closing balance" subtitle={formatDate(statement.to)} trailing={<AppText variant="title3">{drCr(statement.closingBalance)}</AppText>} />
  </>
);
