import Meter from "../../components/Meter";
import cx from "../../../lib/cx";
import { formatFieldValue, swatchColor } from "./fields";

const toneText = {
  warning: "text-warning-text",
  danger: "text-danger-text",
};

const meterTones = { warning: "warning", danger: "danger" };

export default function FieldCell({ field, value, row, context }) {
  const text = formatFieldValue(field, value);
  const tone = field.tone?.(value, row, context);
  if (field.display === "meter") {
    return (
      <span className="inline-flex items-center justify-end gap-2.5">
        <span className={toneText[tone]}>{text}</span>
        <Meter value={Number(value) || 0} max={field.meterTarget?.(row, context) ?? 1} tone={meterTones[tone] ?? "success"} />
      </span>
    );
  }
  if (field.display === "code") return <span className="font-mono text-caption text-text-muted">{text}</span>;
  if (field.display === "swatch" && text) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: swatchColor(value, context.swatches?.[field.id] ?? []) }} aria-hidden="true" />
        {text}
      </span>
    );
  }
  return <span className={cx(toneText[tone])}>{text}</span>;
}
