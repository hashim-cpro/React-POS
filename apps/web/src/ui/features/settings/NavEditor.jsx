import { EyeIcon, EyeSlashIcon, PlusIcon } from "@heroicons/react/24/outline";
import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { listShortcuts, shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import KeyCombo from "../../components/KeyCombo";
import MenuHead from "../../components/MenuHead";
import MenuLabel from "../../components/MenuLabel";
import MenuSeparator from "../../components/MenuSeparator";
import { useShortcutMatcher } from "../../hooks/useShortcut";
import useReorderDrag from "../../layout/useReorderDrag";
import cx from "../../../lib/cx";
import IconToggle from "./IconToggle";
import NavEditorRow from "./NavEditorRow";
import { selectNavigationEntries, selectPinnableEntries, selectVisibleEntries } from "./navigationSlice";
import useNavigationChanges from "./useNavigationChanges";

const STEPS = [
  [listShortcuts.moveUp, -1],
  [listShortcuts.moveDown, 1],
];

const FRAME = "rounded-lg border bg-surface-raised p-2 shadow-popover contrast:border-2";

export default function NavEditor({ framed = false, className }) {
  const entries = useSelector(selectNavigationEntries);
  const visible = useSelector(selectVisibleEntries);
  const pinnable = useSelector(selectPinnableEntries);
  const changes = useNavigationChanges();
  const matches = useShortcutMatcher();
  const rows = useRef({});
  const [focusKey, setFocusKey] = useState(null);
  const keys = entries.map((entry) => entry.key);
  const drag = useReorderDrag(keys, (key, beforeKey) => changes.move(entries.find((entry) => entry.key === key), beforeKey));
  const order = keys.join();
  const shortcutOf = (entry) => visible.find((candidate) => candidate.key === entry.key)?.shortcut;

  useLayoutEffect(() => {
    if (focusKey && order) rows.current[focusKey]?.focus();
  }, [focusKey, order]);

  const handleRowKey = (event, entry) => {
    const step = STEPS.find(([token]) => matches(event, token))?.[1];
    if (step) {
      event.preventDefault();
      setFocusKey(entry.key);
      changes.step(entry, step);
    } else if (matches(event, listShortcuts.selectRow) && !entry.fixed) {
      event.preventDefault();
      changes.toggle(entry);
    }
  };

  const handlePinnableKey = (event, entry) => {
    if (!matches(event, listShortcuts.selectRow) && !matches(event, shortcuts.submit)) return;
    event.preventDefault();
    changes.pin(entry);
  };

  const meta = (entry) => {
    if (entry.hidden) return <span className="font-sans text-caption text-text-muted">hidden</span>;
    const shortcut = shortcutOf(entry);
    return shortcut ? <KeyCombo combo={shortcut} joined /> : <span className="font-sans text-caption text-text-muted">in More</span>;
  };

  const action = (entry) =>
    entry.fixed ? (
      <span className="pr-1.5 font-sans text-caption text-text-muted">always</span>
    ) : (
      <IconToggle icon={entry.hidden ? EyeSlashIcon : EyeIcon} label={entry.hidden ? `Show ${entry.label}` : `Hide ${entry.label}`} onClick={() => changes.toggle(entry)} />
    );

  return (
    <div className={cx("flex flex-col", framed && FRAME, className)}>
      <MenuHead action={<Button variant="ghost" size="sm" onClick={changes.reset}>Reset to store default</Button>}>Navigation</MenuHead>
      <MenuLabel>On the rail · drag to reorder · Alt numbers follow the order</MenuLabel>
      <div role="list" aria-label="On the rail" className="flex flex-col [&>[role=listitem]+[role=listitem]]:shadow-[inset_0_1px_0_var(--border)]">
        {entries.map((entry) => (
          <Fragment key={entry.key}>
            <NavEditorRow
              ref={(node) => {
                rows.current[entry.key] = node;
              }}
              role="listitem"
              tabIndex={0}
              aria-label={`${entry.label}${entry.hidden ? ", hidden" : ""}`}
              entry={entry}
              grip
              off={entry.hidden}
              lifted={entry.key === drag.dragKey}
              dropBefore={drag.gapBefore(entry.key)}
              meta={meta(entry)}
              action={action(entry)}
              onKeyDown={(event) => handleRowKey(event, entry)}
              onFocus={() => setFocusKey(entry.key)}
              {...drag.itemProps(entry.key)}
            />
          </Fragment>
        ))}
        {drag.gapAtEnd && <span className="h-0.5 rounded-full bg-accent" aria-hidden="true" {...drag.gapProps} />}
      </div>
      <p className="flex flex-wrap items-center gap-1.5 px-2.5 pt-2 font-sans text-caption text-text-muted touchonly:hidden">
        <KeyCombo combo={listShortcuts.moveUp} />
        <KeyCombo combo={listShortcuts.moveDown} /> move · <KeyCombo combo={listShortcuts.selectRow} /> show or hide
      </p>
      {pinnable.length > 0 && (
        <>
          <MenuSeparator />
          <MenuLabel>Add a page or pin any saved view</MenuLabel>
          <div role="list" aria-label="Add to the rail" className="flex flex-col [&>*+*]:shadow-[inset_0_1px_0_var(--border)]">
            {pinnable.map((entry) => (
              <NavEditorRow
                key={entry.key}
                role="listitem"
                tabIndex={0}
                aria-label={`Pin ${entry.label}`}
                entry={entry}
                action={<IconToggle icon={PlusIcon} label={`Pin ${entry.label}`} onClick={() => changes.pin(entry)} />}
                onKeyDown={(event) => handlePinnableKey(event, entry)}
              />
            ))}
          </div>
        </>
      )}
      <MenuSeparator />
      <p className="px-2.5 pb-0.5 pt-1 font-sans text-caption text-text-muted">Yours on every device you sign in to. Owners set the store default for new staff.</p>
    </div>
  );
}
