import CheckboxField from "../settings/CheckboxField";
import { CAPABILITIES, CAPABILITY_LABELS } from "./capabilities";

export default function CapabilityChecklist({ selected, onToggle }) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {CAPABILITIES.map((capability) => (
        <CheckboxField key={capability} label={CAPABILITY_LABELS[capability]} checked={selected.includes(capability)} onChange={() => onToggle(capability)} />
      ))}
    </div>
  );
}
