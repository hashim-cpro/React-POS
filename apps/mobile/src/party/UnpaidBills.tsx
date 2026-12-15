import type { UnpaidDocument } from "@orderup/domain";
import { formatMoney } from "@orderup/domain";
import { AppText } from "../components/AppText.tsx";
import { Badge } from "../components/Badge.tsx";
import { ListRow } from "../components/ListRow.tsx";
import { formatDate, formatDays } from "../lib/dates.ts";
import { dueStatus } from "../lib/dueStatus.ts";
import { unpaidTitle } from "../lib/statementText.ts";
import { CenteredMessage } from "../components/CenteredMessage.tsx";

interface UnpaidBillsProps {
  documents: readonly UnpaidDocument[];
}

const paidNote = (document: UnpaidDocument): string => (document.paid > 0 ? ` · paid ${formatMoney(document.paid)} of ${formatMoney(document.amount)}` : "");

export const UnpaidBills = ({ documents }: UnpaidBillsProps) => {
  if (!documents.length) return <CenteredMessage message="Nothing unpaid" />;
  return documents.map((document) => {
    const status = dueStatus(document);
    return (
      <ListRow
        key={document.targetId}
        title={unpaidTitle(document)}
        subtitle={`${formatDate(document.date)} · ${formatDays(document.ageDays)} old${paidNote(document)}`}
        trailing={
          <>
            <AppText variant="title3">{formatMoney(document.remaining)}</AppText>
            <Badge label={status.label} tone={status.overdue ? "danger" : "neutral"} />
          </>
        }
      />
    );
  });
};
