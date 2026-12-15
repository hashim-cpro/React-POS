import { useDispatch, useSelector } from "react-redux";
import SegmentedControl from "../../components/SegmentedControl";
import Select from "../../components/Select";
import Slider from "../../components/Slider";
import Switch from "../../components/Switch";
import { comboText } from "../../../lib/keys";
import { shortcuts } from "../../app/shortcuts";
import { themes, themesFor } from "../../theme/themes";
import { appearanceChanged, selectAppearance, textAreaChanged } from "./appearanceSlice";
import { AREA_SIZES, MOTION, NAME_LINES, PRODUCT_TILES, SPEED_TICKS, TEXT_AREAS_INFO, TEXT_SIZES } from "./appearanceOptions";
import DensityControl from "./DensityControl";
import SettingRow from "./SettingRow";
import SettingsSection from "./SettingsSection";
import ThemeSwatch from "./ThemeSwatch";

const themeOptions = (scheme) => themesFor(scheme).map((theme) => ({ value: theme.id, label: theme.name }));
const lightThemes = themeOptions("light");
const darkThemes = themeOptions("dark");

export default function AppearanceSettings() {
  const dispatch = useDispatch();
  const appearance = useSelector(selectAppearance);
  const change = (patch) => dispatch(appearanceChanged(patch));
  const textIndex = TEXT_SIZES.findIndex((size) => size.value === appearance.text);

  return (
    <div className="flex flex-col gap-4">
      <SettingsSection id="theme" title="Theme" description="Light is the default. It never changes on its own.">
        <div role="radiogroup" aria-label="Theme" className="-mt-0.5 flex flex-wrap gap-3.5 px-4 pb-4">
          {themes.map((theme) => (
            <ThemeSwatch key={theme.id} theme={theme} selected={appearance.theme === theme.id} onSelect={(id) => change({ theme: id })} />
          ))}
        </div>
        <SettingRow id="match-device" title="Match device" description="Switch between two themes when the device goes light or dark. Off by default.">
          <Switch label="Match device" checked={appearance.matchDevice} onChange={(matchDevice) => change({ matchDevice })} />
        </SettingRow>
        <SettingRow
          title="When the device is light / dark"
          description={appearance.matchDevice ? "Pick a theme for each" : "Available when Match device is on"}
          disabled={!appearance.matchDevice}
        >
          <Select size="sm" aria-label="Theme when the device is light" className="w-[130px]" options={lightThemes} value={appearance.theme} disabled={!appearance.matchDevice} onChange={(event) => change({ theme: event.target.value })} />
          <Select size="sm" aria-label="Theme when the device is dark" className="w-[130px]" options={darkThemes} value={appearance.darkTheme} disabled={!appearance.matchDevice} onChange={(event) => change({ darkTheme: event.target.value })} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection
        id="text-size"
        title="Text size"
        description="For everything in the app on this device."
        aside={
          <Slider
            label="Text size"
            min={0}
            max={TEXT_SIZES.length - 1}
            step={1}
            value={textIndex}
            valueText={TEXT_SIZES[textIndex].label}
            ticks={TEXT_SIZES.map((size) => size.label)}
            onChange={(index) => change({ text: TEXT_SIZES[index].value })}
          />
        }
      >
        <div className="px-4 pb-3.5">
          <div className="flex items-center gap-2 rounded-md border border-dashed border-border-strong px-3 py-2.5">
            <b className="flex-1 font-text text-product text-text">Premium Basmati Rice Extra Long Grain Sella Golden Aged 5kg</b>
            <span className="font-sans text-cart text-text">$18.50</span>
          </div>
          <p className="mt-1.5 font-sans text-caption text-text-muted">Preview at the current setting</p>
        </div>
        {TEXT_AREAS_INFO.map(({ area, title, description }) => (
          <SettingRow key={area} id={`text-${area}`} title={title} description={description}>
            <SegmentedControl size="sm" label={title} options={AREA_SIZES} value={appearance.textAreas[area]} onChange={(size) => dispatch(textAreaChanged({ area, size }))} />
          </SettingRow>
        ))}
      </SettingsSection>

      <SettingsSection id="layout" title="Layout">
        <SettingRow id="density" title="Density" description="Large gives 52px buttons and a 64px Charge button for touch tills">
          <DensityControl />
        </SettingRow>
        <SettingRow id="focus-mode" title="Focus mode" description={`Hide the top bar and use the narrow sidebar on every screen · ${comboText(shortcuts.focusMode)}`}>
          <Switch label="Focus mode" checked={appearance.focusMode} onChange={(focusMode) => change({ focusMode })} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection id="products" title="Products">
        <SettingRow id="product-tiles" title="Product tiles" description="Text tiles work best when most products have no picture">
          <SegmentedControl size="sm" label="Product tiles" options={PRODUCT_TILES} value={appearance.productTiles} onChange={(productTiles) => change({ productTiles })} />
        </SettingRow>
        <SettingRow id="name-lines" title="Name lines in tiles" description="Long names wrap instead of being cut">
          <SegmentedControl size="sm" label="Name lines in tiles" options={NAME_LINES} value={appearance.nameLines} onChange={(nameLines) => change({ nameLines })} />
        </SettingRow>
        <SettingRow id="size-chip" title="Show size chip" description="Pull 5kg, 3L, 750ml from the end of the name">
          <Switch label="Show size chip" checked={appearance.sizeChip} onChange={(sizeChip) => change({ sizeChip })} />
        </SettingRow>
        <SettingRow id="highlight-matches" title="Highlight search matches">
          <Switch label="Highlight search matches" checked={appearance.highlightMatches} onChange={(highlightMatches) => change({ highlightMatches })} />
        </SettingRow>
      </SettingsSection>

      <SettingsSection id="motion" title="Motion">
        <SettingRow id="animations" title="Animations" description="Sidebar glide, splash screen, drawers and toasts. Off makes every change instant.">
          <SegmentedControl size="sm" label="Animations" options={MOTION} value={appearance.motion} onChange={(motion) => change({ motion })} />
        </SettingRow>
        <SettingRow id="speed" title="Speed" description="Faster or slower than designed">
          <Slider label="Animation speed" min={0.5} max={2} step={0.25} value={appearance.speed} valueText={`${appearance.speed}×`} ticks={SPEED_TICKS} onChange={(speed) => change({ speed })} />
        </SettingRow>
        <SettingRow id="splash" title="Splash screen on new tab" description="The OrderUp logo while the app loads">
          <Switch label="Splash screen on new tab" checked={appearance.splash} onChange={(splash) => change({ splash })} />
        </SettingRow>
      </SettingsSection>
    </div>
  );
}
