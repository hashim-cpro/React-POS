import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../../app/shortcuts";
import KeyCombo from "../../components/KeyCombo";
import Overlay from "../../components/Overlay";
import useListCursor from "../../hooks/useListCursor";
import { useShortcutMatcher } from "../../hooks/useShortcut";
import { useShell } from "../../layout/ShellContext";
import cx from "../../../lib/cx";
import searchRecords from "../../../lib/search";
import { selectProducts } from "../inventory/inventorySlice";
import { selectAppearance } from "../settings/appearanceSlice";
import { selectLauncherEntries, selectRailEntries } from "../settings/navigationSlice";
import { COMMAND_GROUPS, buildCommands, productCommands } from "./commands";
import CommandRow from "./CommandRow";
import { loadRecentCommands, rememberCommand } from "./recentCommands";

const PRODUCT_LIMIT = 5;
const EMPTY_QUERY_LIMIT = 8;
const SEARCH_FIELDS = ["label", "keywords", "detail", "group"];
const ALL = "All";

const byGroup = (commands) => COMMAND_GROUPS.flatMap((group) => commands.filter((command) => command.group === group));

const emptyQueryResults = (commands) => {
  const recent = loadRecentCommands()
    .map((id) => commands.find((command) => command.id === id))
    .filter(Boolean)
    .map((command) => ({ ...command, group: "Recent" }));
  const rest = commands.filter((command) => command.group === "Actions" && !recent.some((entry) => entry.id === command.id));
  return [...recent, ...rest].slice(0, EMPTY_QUERY_LIMIT);
};

export default function CommandPalette({ onClose }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const shell = useShell();
  const matches = useShortcutMatcher();
  const products = useSelector(selectProducts);
  const appearance = useSelector(selectAppearance);
  const rail = useSelector(selectRailEntries);
  const others = useSelector(selectLauncherEntries);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(ALL);

  const commands = useMemo(
    () => buildCommands({ navigate, dispatch, shell, appearance, entries: [...rail, ...others] }),
    [navigate, dispatch, shell, appearance, rail, others]
  );

  const found = useMemo(() => {
    if (!query.trim()) return emptyQueryResults(commands);
    const matchingProducts = searchRecords(products, query, ["name", "sku"]).slice(0, PRODUCT_LIMIT);
    return byGroup([...searchRecords(commands, query, SEARCH_FIELDS), ...productCommands({ products: matchingProducts, navigate, dispatch })]);
  }, [query, commands, products, navigate, dispatch]);

  const filters = [ALL, ...COMMAND_GROUPS.filter((group) => found.some((command) => command.group === group))];
  const activeFilter = filters.includes(filter) ? filter : ALL;
  const results = activeFilter === ALL ? found : found.filter((command) => command.group === activeFilter);
  const { cursor, setCursor, move } = useListCursor(results.length);

  const run = (command) => {
    rememberCommand(command.id);
    onClose();
    command.run();
  };

  const handleKeyDown = (event) => {
    if (move(event)) return;
    if (event.key === "Tab") {
      event.preventDefault();
      const step = event.shiftKey ? -1 : 1;
      setFilter(filters[(filters.indexOf(activeFilter) + step + filters.length) % filters.length]);
      setCursor(0);
    } else if (matches(event, shortcuts.submit) && results[cursor]) {
      event.preventDefault();
      run(results[cursor]);
    }
  };

  return (
    <Overlay
      label="Command palette"
      onClose={onClose}
      className="z-palette items-start justify-center md:p-6 md:pt-8"
      panelClassName="flex h-full w-full flex-col overflow-hidden bg-surface-raised shadow-dialog contrast:border-2 contrast:border-border md:h-auto md:max-h-[70vh] md:max-w-[640px] md:rounded-xl"
    >
      <label className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
        <MagnifyingGlassIcon className="h-5 w-5 text-text-muted" aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setCursor(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search actions, pages, products, settings"
          aria-label="Search commands"
          className="h-full min-w-0 flex-1 bg-transparent font-text text-[calc(17px*var(--fs-ui))] text-text focus-visible:outline-none"
        />
        <KeyCombo combo={shortcuts.close} />
      </label>
      <ul role="listbox" aria-label="Results" className="min-h-0 flex-1 overflow-y-auto p-1.5">
        {results.map((command, index) => (
          <CommandRow
            key={`${command.group}-${command.id}`}
            command={command}
            query={query}
            groupStart={index === 0 || results[index - 1].group !== command.group}
            selected={index === cursor}
            onHover={() => setCursor(index)}
            onRun={() => run(command)}
          />
        ))}
        {results.length === 0 && <li className="px-3 py-8 text-center font-sans text-body-sm text-text-muted">Nothing matches “{query}”.</li>}
      </ul>
      <footer className="hidden flex-wrap gap-4 border-t bg-surface-sunken px-4 py-2.5 font-sans text-caption text-text-muted md:flex">
        <span className="inline-flex items-center gap-1.5">
          <KeyCombo combo="ArrowUp" />
          <KeyCombo combo="ArrowDown" />
          move
        </span>
        <span className="inline-flex items-center gap-1.5">
          <KeyCombo combo={shortcuts.submit} />
          run
        </span>
        <span className="inline-flex items-center gap-1.5">
          <KeyCombo combo="Tab" />
          filter:
          {filters.slice(1).map((group, index) => (
            <span key={group} className={cx(group === activeFilter && "font-semibold text-text")}>
              {index > 0 && "· "}
              {group}
            </span>
          ))}
        </span>
      </footer>
    </Overlay>
  );
}
