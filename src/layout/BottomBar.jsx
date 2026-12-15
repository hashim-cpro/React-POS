import { Fragment } from "react";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { TILL_PAGE_ID } from "../app/navigation";
import { isEntryActive, selectNavigationEntries, selectPhoneSlotEntries } from "../features/settings/navigationSlice";
import BottomBarFab from "./BottomBarFab";
import BottomBarItem from "./BottomBarItem";

const MORE_ICON = { hero: "squares-2x2" };
const FAB_POSITION = 2;

export default function BottomBar({ onMore }) {
  const location = useLocation();
  const slots = useSelector(selectPhoneSlotEntries);
  const entries = useSelector(selectNavigationEntries);
  const till = entries.find((entry) => entry.kind === "page" && entry.id === TILL_PAGE_ID);
  const shown = [...slots.filter(Boolean), till];
  const firstEmpty = slots.indexOf(null);

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-[5px] bottom-[calc(5px+env(safe-area-inset-bottom))] z-rail flex h-bottombar items-center justify-around rounded-rail bg-surface px-1.5 shadow-rail contrast:border md:hidden"
    >
      {slots.map((entry, index) => (
        <Fragment key={entry?.key ?? `slot-${index}`}>
          {index === FAB_POSITION && <BottomBarFab entry={till} active={isEntryActive(till, location, shown)} />}
          {entry && <BottomBarItem to={entry.to} label={entry.label} icon={entry.icon} active={isEntryActive(entry, location, shown)} />}
          {!entry && index === firstEmpty && <BottomBarItem as="button" type="button" label="More" icon={MORE_ICON} onClick={onMore} />}
          {!entry && index !== firstEmpty && <span className="min-w-touch-min" aria-hidden="true" />}
        </Fragment>
      ))}
    </nav>
  );
}
