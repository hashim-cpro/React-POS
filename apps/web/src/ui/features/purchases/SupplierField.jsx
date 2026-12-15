import { forwardRef, useId, useMemo, useState } from "react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { differenceInCalendarDays } from "date-fns";
import { useSelector } from "react-redux";
import { shortcuts } from "../../app/shortcuts";
import Field from "../../components/Field";
import Input from "../../components/Input";
import SuggestionList from "../../components/SuggestionList";
import useListCursor from "../../hooks/useListCursor";
import searchRecords from "../../../lib/search";
import { selectBills, selectSuppliers } from "./purchasesSlice";

const SUGGESTION_LIMIT = 6;

const lastBillText = (bills, supplier) => {
  const last = bills.find((bill) => bill.supplier === supplier);
  if (!last) return null;
  const days = differenceInCalendarDays(new Date(), new Date(last.date));
  if (days <= 0) return "last bill today";
  return days === 1 ? "last bill yesterday" : `last bill ${days} days ago`;
};

const SupplierField = forwardRef(function SupplierField({ value, onChange, onDone }, ref) {
  const suppliers = useSelector(selectSuppliers);
  const bills = useSelector(selectBills);
  const listId = useId();
  const [open, setOpen] = useState(false);
  const typed = value.trim();
  const matches = useMemo(
    () => searchRecords(suppliers.map((name) => ({ name })), typed, ["name"]).slice(0, SUGGESTION_LIMIT).map(({ name }) => name),
    [suppliers, typed]
  );
  const isKnown = suppliers.includes(typed);
  const options = typed && !isKnown ? [...matches, null] : matches;
  const { cursor, setCursor, move } = useListCursor(options.length);
  const showList = open && options.length > 0 && !(isKnown && matches.length === 1);
  const lastBill = !open && isKnown ? lastBillText(bills, typed) : null;

  const pick = (index) => {
    const name = options[index] ?? typed;
    onChange(name);
    setOpen(false);
    onDone();
  };

  const handleKeyDown = (event) => {
    if (showList && move(event)) return;
    if (event.key === "Escape" && showList) {
      event.preventDefault();
      setOpen(false);
    }
    if (event.key !== "Enter") return;
    event.preventDefault();
    if (showList) pick(cursor);
    else onDone();
  };

  return (
    <Field label="Supplier" shortcut={shortcuts.focusSupplier} htmlFor={listId + "input"} className="relative">
      <Input
        ref={ref}
        id={listId + "input"}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-activedescendant={showList ? `${listId}-${cursor}` : undefined}
        autoComplete="off"
        placeholder="Who are you buying from?"
        value={value}
        inputClassName={lastBill ? "flex-none font-bold [field-sizing:content] max-w-[60%]" : undefined}
        suffix={
          <>
            {lastBill && <span className="min-w-0 flex-1 truncate font-text text-body text-text-secondary">· {lastBill}</span>}
            <ChevronDownIcon className="h-4 w-4 shrink-0 text-text-muted" aria-hidden="true" />
          </>
        }
        onChange={(event) => {
          onChange(event.target.value);
          setCursor(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
      />
      {showList && (
        <SuggestionList
          id={listId}
          label="Suppliers"
          cursor={cursor}
          onHover={setCursor}
          onPick={pick}
          className="absolute left-0 right-0 top-full z-popover mt-1"
          items={options.map((name) => ({
            key: name ?? "new",
            content: name ?? <span>Add “{typed}” as a new supplier</span>,
          }))}
        />
      )}
    </Field>
  );
});

export default SupplierField;
