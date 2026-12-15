import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { PauseCircleIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../../app/shortcuts";
import EmptyState from "../../components/EmptyState";
import KeyCombo from "../../components/KeyCombo";
import useToast from "../../hooks/useToast";
import { formatMoney } from "../../../lib/format";
import { restock, heldRemoved, heldRestored, selectHeld } from "./salesSlice";
import HeldRow from "./HeldRow";
import TableFrame from "./TableFrame";
import TableHead from "./TableHead";
import useCartActions from "./useCartActions";

const COLUMNS = [
  { label: "Held at" },
  { label: "Customer" },
  { label: "Items" },
  { label: "Total", align: "right" },
  { label: "Actions", hidden: true },
];

export default function HeldTab() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const showToast = useToast();
  const held = useSelector(selectHeld);
  const { recall } = useCartActions();
  const [cursor, setCursor] = useState(0);
  const listRef = useRef(null);
  const active = Math.min(cursor, held.length - 1);

  useEffect(() => listRef.current?.focus(), []);

  const recallEntry = (entry) => {
    recall(entry);
    navigate("/sales");
  };

  const discard = (entry) => {
    dispatch(heldRemoved(entry.id));
    restock(dispatch, entry.items, 1);
    showToast({
      message: `Discarded the held sale · ${formatMoney(entry.total)}`,
      actions: [
        {
          label: "Undo",
          shortcut: shortcuts.undo,
          onClick: () => {
            restock(dispatch, entry.items, -1);
            dispatch(heldRestored(entry));
          },
        },
      ],
    });
  };

  const handleKeyDown = (event) => {
    const entry = held[active];
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && held.length) {
      event.preventDefault();
      setCursor((active + step + held.length) % held.length);
    } else if (event.key === "Enter" && entry) {
      event.preventDefault();
      recallEntry(entry);
    } else if (event.key === "Delete" && entry) {
      event.preventDefault();
      discard(entry);
    }
  };

  if (!held.length) {
    return (
      <EmptyState icon={PauseCircleIcon} title="No held sales" className="rounded-lg border bg-surface shadow-card">
        <span className="inline-flex items-center gap-1.5">
          Press <KeyCombo combo={shortcuts.holdSale} /> on a sale to park it and serve the next customer.
        </span>
      </EmptyState>
    );
  }

  return (
    <div className="flex min-h-0 flex-col gap-3">
      <TableFrame ref={listRef} label="Held sales" tabIndex={0} onKeyDown={handleKeyDown}>
          <TableHead columns={COLUMNS} />
          <tbody>
            {held.map((entry, index) => (
              <HeldRow
                key={entry.id}
                entry={entry}
                active={index === active}
                onHover={() => setCursor(index)}
                onRecall={() => recallEntry(entry)}
                onDiscard={() => discard(entry)}
              />
            ))}
          </tbody>
      </TableFrame>
      <p className="flex flex-wrap items-center gap-1.5 font-sans text-caption text-text-muted touchonly:hidden">
        <KeyCombo combo="↑↓" /> move · <KeyCombo combo={shortcuts.submit} /> recall · <KeyCombo combo={shortcuts.removeLine} /> discard (Undo)
      </p>
    </div>
  );
}
