import Checkbox from "../../components/Checkbox";

export default function CheckboxField({ label, checked, onChange }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2 rounded-sm font-sans text-body text-text"
    >
      <Checkbox checked={checked} />
      {label}
    </button>
  );
}
