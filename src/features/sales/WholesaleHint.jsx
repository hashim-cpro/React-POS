import { shortcuts } from "../../app/shortcuts";
import KeyCombo from "../../components/KeyCombo";

export default function WholesaleHint() {
  return (
    <p className="flex flex-wrap items-center gap-1.5 font-sans text-caption text-text-muted touchonly:hidden">
      Lines stay in a grid: <KeyCombo combo="Tab" /> moves across qty and price, <KeyCombo combo={shortcuts.submit} /> adds the next line,
      <KeyCombo combo={shortcuts.primaryAction} /> saves the bill.
    </p>
  );
}
