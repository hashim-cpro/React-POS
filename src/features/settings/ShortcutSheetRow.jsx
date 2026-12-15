import KeyCombo from "../../components/KeyCombo";

export default function ShortcutSheetRow({ item }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b py-1.5 font-sans text-body-sm text-text">
      <span className="min-w-0">{item.label}</span>
      <KeyCombo combo={item.combo} all className="shrink-0" />
    </div>
  );
}
