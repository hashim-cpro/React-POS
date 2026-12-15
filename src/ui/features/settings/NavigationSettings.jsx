import { comboText } from "../../../lib/keys";
import { shortcuts } from "../../app/shortcuts";
import NavEditor from "./NavEditor";
import PhoneBarSlots from "./PhoneBarSlots";

const RULES = [
  "Up to 8 items fit the rail at 1080px tall; more go under a More item at the bottom, in the same order.",
  "Sales and Settings cannot be hidden, so nobody can lock themselves out of the till or of this panel.",
  "A pinned view opens its page on that view and takes the view's name and icon. The rail highlights the pinned item, not the page.",
  `Opened from right-click on the rail, Settings → Navigation, or ${comboText(shortcuts.commandPalette)} “customise navigation”. Every change can be undone from the toast.`,
];

export default function NavigationSettings() {
  return (
    <div className="flex flex-wrap items-start gap-7">
      <div id="navigation-order" className="w-full max-w-[360px] scroll-mt-4">
        <NavEditor framed />
      </div>
      <div id="phone-bar" className="flex w-full max-w-[300px] scroll-mt-4 flex-col gap-2.5">
        <h2 className="font-sans text-title-3 text-text">Phone bottom bar</h2>
        <p className="font-sans text-caption text-text-muted">Four slots around Sales, picked from the same list. Everything else is under More.</p>
        <PhoneBarSlots />
        <p className="font-sans text-caption text-text-muted">Sales stays in the middle: it is the till.</p>
        <h2 className="mt-3.5 font-sans text-title-3 text-text">Rules</h2>
        {RULES.map((rule) => (
          <p key={rule} className="font-sans text-caption text-text-muted">
            {rule}
          </p>
        ))}
      </div>
    </div>
  );
}
