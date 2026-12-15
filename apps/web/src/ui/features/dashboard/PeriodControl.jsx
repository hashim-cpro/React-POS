import { useRef, useState } from "react";
import Button from "../../components/Button";
import Popover from "../../components/Popover";
import SegmentedControl from "../../components/SegmentedControl";
import TextField from "../../components/TextField";
import useClickOutside from "../../hooks/useClickOutside";
import cx from "../../../lib/cx";
import { PERIODS } from "./dashboardPeriod";

export default function PeriodControl({ period, range, compareLabel, onChange, className }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(range);
  const boxRef = useRef(null);
  useClickOutside(boxRef, () => setEditing(false), editing);

  const choose = (value) => {
    if (value === "custom") {
      setDraft(range);
      setEditing(true);
      return;
    }
    setEditing(false);
    onChange(value, range);
  };

  const apply = () => {
    if (!draft.from || !draft.to || draft.from > draft.to) return;
    setEditing(false);
    onChange("custom", draft);
  };

  return (
    <div ref={boxRef} className={cx("relative flex min-w-0 items-center gap-3", className)}>
      <SegmentedControl label="Period" options={PERIODS} value={editing ? "custom" : period} onChange={choose} />
      <span className="whitespace-nowrap font-sans text-caption text-text-muted">{compareLabel}</span>
      {editing && (
        <Popover className="left-0 right-auto w-[300px] p-4">
          <form
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              apply();
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <TextField label="From" type="date" size="sm" value={draft.from} onChange={(event) => setDraft({ ...draft, from: event.target.value })} autoFocus />
              <TextField label="To" type="date" size="sm" value={draft.to} onChange={(event) => setDraft({ ...draft, to: event.target.value })} />
            </div>
            <Button type="submit" variant="primary" size="sm" shortcut="Enter" block>
              Show these days
            </Button>
          </form>
        </Popover>
      )}
    </div>
  );
}
