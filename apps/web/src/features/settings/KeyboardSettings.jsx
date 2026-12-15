import { useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "../../components/Button";
import Card from "../../components/Card";
import SegmentedControl from "../../components/SegmentedControl";
import { changeKeymap } from "../../data/workspace/keymapCommands";
import { isShortcutId, resolveCombos } from "../../lib/keys";
import FocusSettings from "./FocusSettings";
import {
  KEYMAP_PRESETS,
  keymapPresetChanged,
  keymapReset,
  selectKeymap,
  selectKeymapOverrides,
  selectKeymapPreset,
  shortcutRemapped,
  shortcutReset,
} from "./keymapSlice";
import SettingsSection from "./SettingsSection";
import ShortcutRecorder from "./ShortcutRecorder";
import useShortcutGroups from "./useShortcutGroups";

const remappableGroups = (groups) =>
  groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item, index, items) => isShortcutId(item.combo) && items.findIndex((other) => other.combo === item.combo) === index),
    }))
    .filter((group) => group.items.length);

const scopesOf = (groups) => {
  const scopes = {};
  groups.forEach((group) =>
    group.items.forEach((item) => {
      const scope = (scopes[item.combo] ??= { global: false, pages: new Set(), label: item.label });
      scope.global ||= group.global;
      group.pages.forEach((page) => scope.pages.add(page));
    })
  );
  return scopes;
};

const overlaps = (a, b) => a.global || b.global || [...a.pages].some((page) => b.pages.has(page));

export default function KeyboardSettings() {
  const dispatch = useDispatch();
  const preset = useSelector(selectKeymapPreset);
  const overrides = useSelector(selectKeymapOverrides);
  const keymap = useSelector(selectKeymap);
  const allGroups = useShortcutGroups();
  const groups = useMemo(() => remappableGroups(allGroups), [allGroups]);
  const scopes = useMemo(() => scopesOf(groups), [groups]);

  const findConflict = useCallback(
    (id, combo) => {
      const owner = Object.keys(scopes).find(
        (other) => other !== id && overlaps(scopes[id], scopes[other]) && resolveCombos(other, keymap).includes(combo)
      );
      return owner ? { combo: owner, label: scopes[owner].label } : null;
    },
    [scopes, keymap]
  );

  const commit = useCallback((id, combo, replaces) => dispatch(changeKeymap(shortcutRemapped({ id, combo, replaces }))), [dispatch]);
  const reset = useCallback((id) => dispatch(changeKeymap(shortcutReset(id))), [dispatch]);

  return (
    <div className="flex flex-col gap-4">
      <Card padding="sm">
        <div id="keyboard-preset" className="flex scroll-mt-4 flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="font-sans text-title-3 text-text">Preset</h2>
            <p className="font-sans text-caption text-text-muted">Start from a layout, then change any key below.</p>
          </div>
          <SegmentedControl label="Keyboard preset" options={KEYMAP_PRESETS} value={preset} onChange={(value) => dispatch(changeKeymap(keymapPresetChanged(value)))} />
          <Button variant="ghost" size="sm" disabled={!Object.keys(overrides).length} onClick={() => dispatch(changeKeymap(keymapReset()))}>
            Reset all
          </Button>
        </div>
      </Card>
      {groups.map((group) => (
        <SettingsSection key={group.title} id={`keys-${group.title.toLowerCase().replace(/\W+/g, "-")}`} title={group.title}>
          {group.items.map((item) => (
            <ShortcutRecorder
              key={item.combo}
              item={item}
              preset={preset}
              bound={resolveCombos(item.combo, keymap).length > 0}
              customised={Object.hasOwn(overrides, item.combo)}
              findConflict={findConflict}
              onCommit={commit}
              onReset={reset}
            />
          ))}
        </SettingsSection>
      ))}
      <FocusSettings />
    </div>
  );
}
