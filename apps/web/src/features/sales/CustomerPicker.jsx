import { useId, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Dialog from "../../components/Dialog";
import SearchField from "../../components/SearchField";
import useForm from "../../hooks/useForm";
import searchRecords from "../../lib/search";
import NewPartyForm from "./NewPartyForm";
import PartyRow from "./PartyRow";
import { partyAdded } from "../../data/sales/commands";
import { selectParties } from "./salesSlice";

const toParty = (values, wholesale) => ({
  name: values.name.trim(),
  phone: values.phone.trim(),
  wholesale,
  balance: 0,
  discount: Number(values.discount) || 0,
  termsDays: Number(values.termsDays) || 0,
  priceList: values.priceList,
});

const partyDetail = (party) => [party.phone, party.termsDays ? `${party.termsDays} days credit` : null].filter(Boolean).join(" · ");

export default function CustomerPicker({ wholesale, onPick, onClose }) {
  const dispatch = useDispatch();
  const parties = useSelector(selectParties);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [creating, setCreating] = useState(false);
  const form = useForm({ name: "", phone: "", discount: "", termsDays: wholesale ? "14" : "0", priceList: "wholesale" });
  const noun = wholesale ? "party" : "customer";

  const options = useMemo(() => {
    const matches = searchRecords(parties, query, ["name", "phone"]).map((party) => ({ key: party.id, party, title: party.name, detail: partyDetail(party) }));
    const walkIn = !wholesale && !query ? [{ key: "walk-in", party: null, title: "Walk-in", detail: "No customer on the bill" }] : [];
    const create = query.trim() ? [{ key: "new", create: true, title: `Add “${query.trim()}”`, detail: `New ${noun}` }] : [];
    return [...walkIn, ...matches, ...create];
  }, [parties, query, wholesale, noun]);

  const choose = (option) => {
    if (!option) return;
    if (option.create) {
      form.setValue("name", query.trim());
      setCreating(true);
      return;
    }
    onPick(option.party);
  };

  const save = () => {
    if (!form.values.name.trim()) return;
    onPick(dispatch(partyAdded(toParty(form.values, wholesale))));
  };

  const handleKeyDown = (event) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step) {
      event.preventDefault();
      setCursor((current) => (current + step + options.length) % options.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(options[cursor]);
    }
  };

  if (creating) {
    return (
      <Dialog key="new" size={wholesale ? "md" : "sm"} title={`New ${noun}`} onClose={onClose} onSubmit={save} submitLabel={`Add ${noun}`}>
        <NewPartyForm field={form.field} wholesale={wholesale} />
      </Dialog>
    );
  }

  return (
    <Dialog key="list" title={wholesale ? "Choose party" : "Choose customer"} description="Type a name or phone, then Enter" onClose={onClose}>
      <SearchField
        data-autofocus
        placeholder={`Search ${noun === "party" ? "parties" : "customers"}`}
        aria-label={`Search ${noun}`}
        role="combobox"
        aria-expanded="true"
        aria-controls={listId}
        aria-activedescendant={`${listId}-${cursor}`}
        shortcut={null}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setCursor(0);
        }}
        onKeyDown={handleKeyDown}
      />
      <div id={listId} role="listbox" aria-label={noun} className="-mx-2 flex max-h-[50dvh] flex-col overflow-y-auto">
        {options.map((option, index) => (
          <PartyRow
            key={option.key}
            id={`${listId}-${index}`}
            title={option.title}
            detail={option.detail}
            party={option.party}
            active={index === cursor}
            onPick={() => choose(option)}
            onHover={() => setCursor(index)}
          />
        ))}
        {options.length === 0 && <p className="px-2.5 py-3 font-sans text-body-sm text-text-muted">No {noun === "party" ? "parties" : "customers"} yet. Type a name to add one.</p>}
      </div>
    </Dialog>
  );
}
