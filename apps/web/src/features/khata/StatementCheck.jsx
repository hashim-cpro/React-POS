import { useState } from "react";
import { useDispatch } from "react-redux";
import Button from "../../components/Button";
import TextField from "../../components/TextField";
import { statementChecked } from "../../data/khata/commands";
import { formatDay, formatMoney } from "../../lib/format";
import { supplierSign } from "./khataBalance";

const differenceText = (difference) => {
  if (difference === 0) return "Matches your khata.";
  return difference > 0 ? `They claim ${formatMoney(difference)} more than your khata.` : `They claim ${formatMoney(-difference)} less than your khata.`;
};

export default function StatementCheck({ party, range, closing, lastCheck }) {
  const dispatch = useDispatch();
  const [claimed, setClaimed] = useState("");
  const sign = supplierSign(party);
  const ours = sign * closing;
  const typed = claimed.trim() !== "";
  const difference = Math.round(((Number(claimed) || 0) - ours) * 100) / 100;

  const save = () => {
    dispatch(statementChecked({ partyId: party.id, from: range.from, to: range.to, claimed: sign * (Number(claimed) || 0), ours: closing }));
    setClaimed("");
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-end gap-2">
        <TextField className="flex-1" label={sign < 0 ? "Their statement says you owe" : "They say they owe"} inputMode="decimal" value={claimed} onChange={(event) => setClaimed(event.target.value)} />
        <Button size="sm" disabled={!typed} onClick={save}>
          Save check
        </Button>
      </div>
      {typed && <p className="font-sans text-caption text-text-muted">{differenceText(difference)}</p>}
      {!typed && lastCheck && (
        <p className="font-sans text-caption text-text-muted">
          Last checked to {formatDay(lastCheck.date)} · {differenceText(sign * lastCheck.difference)}
        </p>
      )}
    </div>
  );
}
