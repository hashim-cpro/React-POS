import { useSelector } from "react-redux";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../../app/shortcuts";
import Field from "../../components/Field";
import { fieldSurface } from "../../components/fieldStyles";
import { formatMoney } from "../../../lib/format";
import cx from "../../../lib/cx";
import { selectCustomer } from "./cartSlice";

export default function PartyField({ onOpen }) {
  const party = useSelector(selectCustomer);
  return (
    <Field label="Party" shortcut={shortcuts.customer}>
      <button type="button" onClick={onOpen} className={cx(fieldSurface(), "flex h-control-md items-center gap-2 px-3 text-left")}>
        <span className="min-w-0 flex-1 truncate font-text">
          {party ? (
            <>
              <b className="font-bold">{party.name}</b> · balance {formatMoney(party.balance ?? 0)}
            </>
          ) : (
            <span className="text-text-placeholder">Choose a party</span>
          )}
        </span>
        <ChevronDownIcon className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
      </button>
    </Field>
  );
}
