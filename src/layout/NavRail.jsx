import { Fragment } from "react";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { isEntryActive, selectMoreShortcut, selectRailEntries } from "../features/settings/navigationSlice";
import useNavigationChanges from "../features/settings/useNavigationChanges";
import Logo from "./Logo";
import RailGap from "./RailGap";
import RailItem from "./RailItem";
import useRailIndicator from "./useRailIndicator";
import useReorderDrag from "./useReorderDrag";

const MORE_ICON = { hero: "squares-2x2" };

export default function NavRail({ editing, launcherOpen, onCustomise, onMore, moreRef }) {
  const location = useLocation();
  const entries = useSelector(selectRailEntries);
  const moreShortcut = useSelector(selectMoreShortcut);
  const changes = useNavigationChanges();
  const keys = entries.map((entry) => entry.key);
  const activeIndex = entries.findIndex((entry) => isEntryActive(entry, location, entries));
  const { navRef, indicatorRef, markedIndex } = useRailIndicator(activeIndex);
  const drag = useReorderDrag(keys, (key, beforeKey) => changes.move(entries.find((entry) => entry.key === key), beforeKey), editing);
  const liftedIndex = keys.indexOf(drag.dragKey);
  const quietDivider = (index) => index === 0 || index === activeIndex || index === activeIndex + 1 || index === liftedIndex || index === liftedIndex + 1;

  return (
    <aside
      aria-label="Main"
      data-rail=""
      onContextMenu={(event) => {
        event.preventDefault();
        onCustomise();
      }}
      className="z-rail my-1 ml-[5px] hidden w-rail-compact shrink-0 flex-col items-center overflow-y-auto overflow-x-hidden rounded-rail bg-surface py-4 shadow-rail contrast:border md:flex lg:w-rail focused:w-rail-compact"
    >
      <Logo />
      <nav ref={navRef} className="relative mt-[15px] flex flex-col items-center">
        {entries.map((entry, index) => (
          <Fragment key={entry.key}>
            {drag.gapBefore(entry.key) && <RailGap {...drag.gapProps} />}
            <RailItem
              to={entry.to}
              label={entry.label}
              icon={entry.icon}
              shortcut={entry.shortcut}
              indicated
              plainDivider={quietDivider(index) || drag.gapBefore(entry.key)}
              active={index === activeIndex}
              marked={index === markedIndex}
              lifted={entry.key === drag.dragKey}
              {...drag.itemProps(entry.key)}
            />
          </Fragment>
        ))}
        {drag.gapAtEnd && <RailGap {...drag.gapProps} />}
        <RailItem
          as="button"
          ref={moreRef}
          type="button"
          label="More"
          icon={MORE_ICON}
          shortcut={moreShortcut}
          aria-haspopup="dialog"
          aria-expanded={launcherOpen}
          highlighted={launcherOpen}
          plainDivider={entries.length === 0 || activeIndex === entries.length - 1 || drag.gapAtEnd}
          onClick={onMore}
        />
        <span
          ref={indicatorRef}
          aria-hidden="true"
          className="rail-indicator pointer-events-none absolute left-1/2 top-[5px] z-[1] -ml-[34px] h-[60px] w-[68px] rounded-sm bg-accent will-change-transform lg:-ml-[47.5px] lg:h-rail-item-height lg:w-rail-item focused:-ml-[34px] focused:h-[60px] focused:w-[68px]"
          hidden={activeIndex === -1}
        />
      </nav>
    </aside>
  );
}
