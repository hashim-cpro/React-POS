import { useEffect, useState } from "react";
import Button from "../../components/Button";
import KeyCombo from "../../components/KeyCombo";
import cx from "../../../lib/cx";
import { comboFromEvent, comboText, isReservedCombo } from "../../../lib/keys";

const chipStyles = {
  idle: "border border-border-strong bg-surface",
  recording: "border-2 border-accent bg-accent-soft px-2.5 font-sans text-caption font-medium text-accent-text",
  conflict: "border-2 border-danger bg-surface",
  refused: "border-2 border-danger bg-surface",
};

export default function ShortcutRecorder({ item, preset, bound, customised, findConflict, onCommit, onReset }) {
  const [state, setState] = useState({ mode: "idle" });

  useEffect(() => {
    if (state.mode !== "recording") return undefined;
    const record = (event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.key === "Escape") return setState({ mode: "idle" });
      const combo = comboFromEvent(event);
      if (!combo) return undefined;
      if (isReservedCombo(combo, preset)) return setState({ mode: "refused", combo });
      const owner = findConflict(item.combo, combo);
      if (owner) return setState({ mode: "conflict", combo, owner });
      onCommit(item.combo, combo);
      return setState({ mode: "idle" });
    };
    window.addEventListener("keydown", record, true);
    return () => window.removeEventListener("keydown", record, true);
  }, [state.mode, preset, item.combo, findConflict, onCommit]);

  const message = {
    conflict: state.owner && `${comboText(state.combo ?? "")} is already “${state.owner.label}”. Replace it?`,
    refused: state.combo && `${comboText(state.combo)} is kept by the browser. Pick another key.`,
  }[state.mode];

  const cancelOnEscape = (event) => {
    if (event.key !== "Escape" || state.mode === "idle") return;
    event.stopPropagation();
    setState({ mode: "idle" });
  };

  const replace = () => {
    onCommit(item.combo, state.combo, state.owner.combo);
    setState({ mode: "idle" });
  };

  return (
    <div className="grid grid-cols-[1fr_auto_auto] items-center gap-4 border-t px-4 py-3">
      <div className="min-w-0">
        <p className="font-sans text-label text-text">{item.label}</p>
        <p className={cx("font-sans text-caption", message ? "text-danger-text" : "text-text-muted")}>{message ?? item.description}</p>
      </div>
      <button
        type="button"
        aria-label={`Change the key for ${item.label}`}
        onClick={() => setState({ mode: state.mode === "recording" ? "idle" : "recording" })}
        onKeyDown={cancelOnEscape}
        className={cx("inline-flex h-[34px] min-w-[120px] items-center gap-1 rounded-md px-1.5", chipStyles[state.mode])}
      >
        {state.mode === "recording" && "Press the new keys…  Esc cancels"}
        {(state.mode === "conflict" || state.mode === "refused") && <KeyCombo combo={state.combo} />}
        {state.mode === "idle" && bound && <KeyCombo combo={item.combo} all />}
        {state.mode === "idle" && !bound && <span className="px-1 font-sans text-caption text-text-muted">Not set</span>}
      </button>
      {state.mode === "conflict" ? (
        <Button variant="secondary" size="sm" onClick={replace}>
          Replace
        </Button>
      ) : (
        <Button variant="ghost" size="sm" disabled={!customised} onClick={() => onReset(item.combo)}>
          Reset
        </Button>
      )}
    </div>
  );
}
