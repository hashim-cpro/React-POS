import { useDispatch, useSelector } from "react-redux";
import Select from "../../components/Select";
import { changeKeymap } from "../../data/workspace/keymapCommands";
import CheckboxField from "./CheckboxField";
import DensityControl from "./DensityControl";
import { UNDO_WINDOWS } from "./appearanceOptions";
import { focusPreferenceChanged, selectFocusPreferences } from "./keymapSlice";
import SettingRow from "./SettingRow";
import SettingsSection from "./SettingsSection";

const TOGGLES = [
  { key: "typeToSearch", label: "Type anywhere to search" },
  { key: "returnFocus", label: "Return focus to scan field" },
  { key: "enterCharges", label: "Enter on empty scan field charges" },
];

export default function FocusSettings() {
  const dispatch = useDispatch();
  const focus = useSelector(selectFocusPreferences);
  const change = (patch) => dispatch(changeKeymap(focusPreferenceChanged(patch)));

  return (
    <SettingsSection
      id="focus"
      title="Focus"
      description="Where the cursor goes when a page opens and after each action."
      aside={
        <div className="flex flex-wrap items-center gap-4">
          {TOGGLES.map(({ key, label }) => (
            <CheckboxField key={key} label={label} checked={focus[key]} onChange={(value) => change({ [key]: value })} />
          ))}
        </div>
      }
    >
      <SettingRow id="undo-window" title="Undo window" description="How long the Undo toast stays">
        <Select size="sm" aria-label="Undo window" className="w-[140px]" options={UNDO_WINDOWS} value={String(focus.undoSeconds)} onChange={(event) => change({ undoSeconds: Number(event.target.value) })} />
      </SettingRow>
      <SettingRow title="Density" description="Saved on this device">
        <DensityControl />
      </SettingRow>
    </SettingsSection>
  );
}
