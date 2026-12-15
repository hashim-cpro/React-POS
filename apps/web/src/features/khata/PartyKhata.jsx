import { XMarkIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import Button from "../../components/Button";
import SegmentedControl from "../../components/SegmentedControl";
import Spinner from "../../components/Spinner";
import { countLabel, formatAmount } from "../../lib/format";
import { balanceLabel, partyKind } from "./khataBalance";
import { DEFAULT_PERIOD, PERIODS, periodRange } from "./khataPeriod";
import KhataSection from "./KhataSection";
import PaymentForm from "./PaymentForm";
import StatementCheck from "./StatementCheck";
import StatementEntries from "./StatementEntries";
import UnpaidBills from "./UnpaidBills";
import usePartyKhata from "../../data/khata/usePartyKhata";

export default function PartyKhata({ party, onClose }) {
  const [period, setPeriod] = useState(DEFAULT_PERIOD);
  const range = periodRange(period);
  const { data: khata } = usePartyKhata(party.id, range);
  const balance = khata?.closing ?? party.balance;

  return (
    <aside aria-label={`Khata of ${party.name}`} className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-lg border bg-surface shadow-card">
      <header className="flex items-center gap-2 border-b py-3 pl-4 pr-3">
        <div className="min-w-0 flex-1">
          <h3 className="m-0 truncate font-sans text-title-3 text-text">{party.name}</h3>
          <p className="m-0 font-sans text-caption text-text-muted">
            {partyKind(party)}
            {party.phone && ` · ${party.phone}`}
            {party.termsDays > 0 && ` · ${party.termsDays} day terms`}
          </p>
        </div>
        <Button variant="ghost" size="sm" icon={XMarkIcon} aria-label="Close" onClick={onClose} />
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-3">
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="m-0 font-sans text-caption text-text-muted">{balanceLabel(balance)}</p>
            <p className="m-0 font-sans text-title-2 tabular-nums text-text">{formatAmount(Math.abs(balance))}</p>
          </div>
          <SegmentedControl label="Period" size="sm" options={PERIODS} value={period} onChange={setPeriod} />
        </div>
        {!khata ? (
          <Spinner />
        ) : (
          <>
            <KhataSection title={khata.unpaid.length ? `Unpaid · ${countLabel(khata.unpaid.length, "bill")}` : "Unpaid"}>
              <UnpaidBills bills={khata.unpaid} />
            </KhataSection>
            <KhataSection title="Check their statement">
              <StatementCheck party={party} range={range} closing={khata.closing} lastCheck={khata.lastCheck} />
            </KhataSection>
            <KhataSection title="Statement">
              <StatementEntries khata={khata} />
            </KhataSection>
          </>
        )}
      </div>
      <footer className="border-t bg-surface-sunken px-4 py-3">
        <PaymentForm party={party} balance={balance} />
      </footer>
    </aside>
  );
}
