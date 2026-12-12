import { useState } from "react";
import { CommandLineIcon, SwatchIcon } from "@heroicons/react/24/outline";
import Page from "../../components/Page";
import SegmentedControl from "../../components/SegmentedControl";
import cx from "../../lib/cx";
import AppearanceSettings from "./AppearanceSettings";
import KeyboardSettings from "./KeyboardSettings";

const SECTIONS = [
  { value: "appearance", label: "Appearance", icon: SwatchIcon, page: AppearanceSettings },
  { value: "keyboard", label: "Keyboard", icon: CommandLineIcon, page: KeyboardSettings },
];

export default function SettingsPage() {
  const [section, setSection] = useState(SECTIONS[0].value);
  const Section = SECTIONS.find((entry) => entry.value === section).page;

  return (
    <Page className="lg:flex-row lg:items-start">
      <SegmentedControl label="Settings section" options={SECTIONS} value={section} onChange={setSection} block className="lg:hidden" />
      <nav aria-label="Settings sections" className="hidden w-56 shrink-0 flex-col gap-1 lg:flex">
        {SECTIONS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            aria-current={section === value ? "page" : undefined}
            onClick={() => setSection(value)}
            className={cx(
              "flex h-control-md items-center gap-2.5 rounded-md px-3 font-sans text-label transition-colors duration-instant",
              section === value ? "bg-accent-soft text-accent-text" : "text-text-secondary hover:bg-accent-ghost hover:text-text"
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>
      <div className="min-w-0 flex-1">
        <Section />
      </div>
    </Page>
  );
}
