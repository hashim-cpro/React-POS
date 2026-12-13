import { useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { shortcuts } from "../../app/shortcuts";
import Card from "../../components/Card";
import HighlightedText from "../../components/HighlightedText";
import MenuSearch from "../../components/MenuSearch";
import useAutoFocus from "../../hooks/useAutoFocus";
import useListCursor from "../../hooks/useListCursor";
import { useShortcutMatcher } from "../../hooks/useShortcut";
import cx from "../../lib/cx";
import searchRecords from "../../lib/search";
import { selectSettingsSections, settingPath } from "./settingsSections";

const toSectionRows = (sections) =>
  sections.map((section) => ({ key: section.id, label: section.label, keywords: section.settings.map((setting) => `${setting.label} ${setting.keywords}`).join(" "), to: settingPath(section) }));

const toSettingRows = (sections) =>
  sections.flatMap((section) =>
    section.settings.map((setting) => ({ key: `${section.id}#${setting.id}`, label: setting.label, detail: section.label, keywords: setting.keywords, to: settingPath(section, setting) }))
  );

export default function SettingsNav({ current, className }) {
  const navigate = useNavigate();
  const matches = useShortcutMatcher();
  const sections = useSelector(selectSettingsSections);
  const sectionRows = useMemo(() => toSectionRows(sections), [sections]);
  const settingRows = useMemo(() => toSettingRows(sections), [sections]);
  const [query, setQuery] = useState("");
  const searchRef = useRef(null);
  const listRef = useRef(null);
  useAutoFocus(searchRef);
  const rows = query.trim() ? [...searchRecords(sectionRows, query, ["label"]), ...searchRecords(settingRows, query, ["label", "keywords", "detail"])] : sectionRows;
  const { cursor, setCursor, move } = useListCursor(rows.length);
  const searching = Boolean(query.trim());
  const focusRow = (index) => {
    if (!searching) listRef.current?.querySelectorAll("[data-settings-row]")[index]?.focus();
  };

  const handleKeyDown = (event) => {
    if (move(event, focusRow)) return;
    if (searching && matches(event, shortcuts.submit) && rows[cursor]) {
      event.preventDefault();
      navigate(rows[cursor].to);
    }
  };

  return (
    <Card as="nav" padding="none" className={cx("flex flex-col p-2 lg:w-[220px] lg:shrink-0 lg:self-start", className)}>
      <div ref={listRef} className="flex flex-col" onKeyDown={handleKeyDown}>
        <MenuSearch
          ref={searchRef}
          placeholder="Find a setting"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setCursor(0);
          }}
        />
        {rows.map((row, index) => (
          <button
            key={row.key}
            type="button"
            data-settings-row=""
            aria-current={row.key === current ? "page" : undefined}
            onClick={() => navigate(row.to)}
            onMouseMove={() => searching && setCursor(index)}
            onFocus={() => setCursor(index)}
            className={cx(
              "flex min-h-10 items-center gap-3 rounded-sm px-2.5 py-1.5 text-left font-sans text-body text-text transition-colors duration-instant hover:bg-accent-ghost",
              (searching ? index === cursor : row.key === current) && "bg-accent-soft hover:bg-accent-soft"
            )}
          >
            <span className="min-w-0 flex-1">
              <HighlightedText text={row.label} query={query} />
            </span>
            {row.detail && <span className="font-sans text-caption text-text-muted">{row.detail}</span>}
          </button>
        ))}
        {rows.length === 0 && <p className="px-2.5 py-3 font-sans text-caption text-text-muted">Nothing matches “{query}”.</p>}
      </div>
    </Card>
  );
}
