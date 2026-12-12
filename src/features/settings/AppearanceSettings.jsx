import { useDispatch, useSelector } from "react-redux";
import Select from "../../components/Select";
import SegmentedControl from "../../components/SegmentedControl";
import Switch from "../../components/Switch";
import { TEXT_AREAS } from "../../theme/appearance";
import { themes, themesFor } from "../../theme/themes";
import { appearanceChanged, selectAppearance, textAreaChanged } from "./appearanceSlice";
import { AREA_SIZES, DENSITIES, MOTION, TEXT_AREA_LABELS, TEXT_SIZES } from "./appearanceOptions";
import SettingRow from "./SettingRow";
import SettingsSection from "./SettingsSection";
import ThemeSwatch from "./ThemeSwatch";

const darkThemeOptions = themesFor("dark").map((theme) => ({ value: theme.id, label: theme.name }));

export default function AppearanceSettings() {
  const dispatch = useDispatch();
  const appearance = useSelector(selectAppearance);
  const change = (patch) => dispatch(appearanceChanged(patch));

  return (
    <div className="flex flex-col gap-4">
      <SettingsSection title="Theme" description="Saved on this device. Light stays on unless you choose otherwise.">
        <div role="radiogroup" aria-label="Theme" className="grid grid-cols-2 gap-3 border-t p-4 sm:grid-cols-3 lg:px-5 2xl:grid-cols-7 xl:grid-cols-4">
          {themes.map((theme) => (
            <ThemeSwatch key={theme.id} theme={theme} selected={appearance.theme === theme.id} onSelect={(id) => change({ theme: id })} />
          ))}
        </div>
        <SettingRow title="Match device" description="Use a dark theme when this device is in dark mode.">
          <Switch label="Match device" checked={appearance.matchDevice} onChange={(matchDevice) => change({ matchDevice })} />
        </SettingRow>
        {appearance.matchDevice && (
          <SettingRow title="Dark theme" description="Used while the device is in dark mode.">
            <Select size="sm" aria-label="Dark theme" options={darkThemeOptions} value={appearance.darkTheme} onChange={(event) => change({ darkTheme: event.target.value })} />
          </SettingRow>
        )}
      </SettingsSection>

      <SettingsSection title="Text size" description="Make one area bigger without changing the rest.">
        <SettingRow title="Overall">
          <SegmentedControl label="Overall text size" options={TEXT_SIZES} value={appearance.text} onChange={(text) => change({ text })} />
        </SettingRow>
        {TEXT_AREAS.map((area) => (
          <SettingRow key={area} title={TEXT_AREA_LABELS[area]}>
            <Select
              size="sm"
              aria-label={TEXT_AREA_LABELS[area]}
              options={AREA_SIZES}
              value={appearance.textAreas[area]}
              onChange={(event) => dispatch(textAreaChanged({ area, size: event.target.value }))}
            />
          </SettingRow>
        ))}
        <p className="border-t bg-surface-sunken px-4 py-3 lg:px-5">
          <span className="font-text text-product text-text">Premium Basmati Rice Extra Long Grain 5kg</span>
          <span className="ml-3 font-sans text-cart text-text">$18.50</span>
        </p>
      </SettingsSection>

      <SettingsSection title="Layout and motion">
        <SettingRow title="Density" description="Auto uses Large on touch screens and Comfortable with a mouse.">
          <SegmentedControl label="Density" options={DENSITIES} value={appearance.density} onChange={(density) => change({ density })} />
        </SettingRow>
        <SettingRow title="Animations" description="Off makes every change instant.">
          <SegmentedControl label="Animations" options={MOTION} value={appearance.motion} onChange={(motion) => change({ motion })} />
        </SettingRow>
        <SettingRow title="Animation speed" description={`${appearance.speed}×`}>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.25"
            aria-label="Animation speed"
            value={appearance.speed}
            onChange={(event) => change({ speed: Number(event.target.value) })}
            className="w-56 accent-accent"
          />
        </SettingRow>
      </SettingsSection>
    </div>
  );
}
