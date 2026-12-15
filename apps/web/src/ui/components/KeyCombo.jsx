import { useSelector } from "react-redux";
import { selectKeymap } from "../features/settings/keymapSlice";
import cx from "../../lib/cx";
import { comboLabels, resolveCombos } from "../../lib/keys";
import Kbd from "./Kbd";

export default function KeyCombo({ combo, tone, joined = false, all = false, className }) {
  const keymap = useSelector(selectKeymap);
  const combos = resolveCombos(combo, keymap);
  const shown = all ? combos : combos.slice(0, 1);
  if (!shown.length) return null;

  return (
    <span className={cx("inline-flex items-center gap-1 touchonly:hidden", className)}>
      {shown.map((resolved, index) => {
        const labels = comboLabels(resolved);
        return (
          <span key={resolved} className={cx("inline-flex items-center gap-1", index > 0 && "ml-1.5")}>
            {joined ? (
              <Kbd tone={tone}>{labels.join(" ")}</Kbd>
            ) : (
              labels.map((label) => (
                <Kbd key={label} tone={tone}>
                  {label}
                </Kbd>
              ))
            )}
          </span>
        );
      })}
    </span>
  );
}
