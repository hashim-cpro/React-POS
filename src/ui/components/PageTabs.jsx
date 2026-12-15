import { useEffect, useRef } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { shortcuts } from "../app/shortcuts";
import useShortcut from "../hooks/useShortcut";
import cx from "../../lib/cx";
import KeyCombo from "./KeyCombo";

const TAB_COMBOS = [shortcuts.previousTab, shortcuts.nextTab];

const isActive = (tab, pathname) => (tab.end ? pathname === tab.to : pathname.startsWith(tab.to));

export default function PageTabs({ label, tabs, className }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const listRef = useRef(null);
  const activeIndex = tabs.findIndex((tab) => isActive(tab, pathname));

  useShortcut(TAB_COMBOS, (_, combo) => {
    const step = combo === shortcuts.nextTab ? 1 : -1;
    navigate(tabs[(Math.max(0, activeIndex) + step + tabs.length) % tabs.length].to);
  });

  useEffect(() => {
    listRef.current?.querySelector("[aria-current='page']")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [pathname]);

  return (
    <nav aria-label={label} className={cx("flex items-center gap-1 shadow-[inset_0_-1px_0_var(--border)]", className)}>
      <div ref={listRef} className="flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none]">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive: active }) =>
              cx(
                "relative inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap px-3 font-sans text-label transition-colors duration-instant hover:text-text focus-visible:-outline-offset-2",
                active
                  ? "text-text after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:rounded-t-[3px] after:bg-accent"
                  : "text-text-secondary"
              )
            }
          >
            {tab.label}
            {tab.count > 0 && <span className="font-sans text-caption font-medium text-text-muted">{tab.count}</span>}
            {tab.shortcut && <KeyCombo combo={tab.shortcut} />}
          </NavLink>
        ))}
      </div>
      <span className="ml-auto hidden shrink-0 items-center gap-1.5 md:flex touch:hidden">
        {TAB_COMBOS.map((combo) => (
          <KeyCombo key={combo} combo={combo} />
        ))}
      </span>
    </nav>
  );
}
