import { shortcutGroups } from "../../app/shortcuts";
import KeyCombo from "../../components/KeyCombo";
import SettingsSection from "./SettingsSection";

export default function KeyboardSettings() {
  return (
    <div className="flex flex-col gap-4">
      {shortcutGroups.map((group) => (
        <SettingsSection key={group.title} title={group.title}>
          <ul>
            {group.items.map(({ combo, label }) => (
              <li key={label} className="flex items-center justify-between gap-4 border-t px-4 py-2.5 lg:px-5">
                <span className="font-sans text-body-sm text-text">{label}</span>
                <KeyCombo combo={combo} className="touch:inline-flex" />
              </li>
            ))}
          </ul>
        </SettingsSection>
      ))}
    </div>
  );
}
