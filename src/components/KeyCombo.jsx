import cx from "../lib/cx";
import { comboLabels } from "../lib/keys";
import Kbd from "./Kbd";

export default function KeyCombo({ combo, tone, joined = false, className }) {
  const labels = comboLabels(combo);
  return (
    <span className={cx("inline-flex items-center gap-1 touch:hidden", className)}>
      {joined ? (
        <Kbd tone={tone}>{labels.join("")}</Kbd>
      ) : (
        labels.map((label) => (
          <Kbd key={label} tone={tone}>
            {label}
          </Kbd>
        ))
      )}
    </span>
  );
}
