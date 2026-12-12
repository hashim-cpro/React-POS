import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { shortcuts } from "../../app/shortcuts";
import HighlightedText from "../../components/HighlightedText";
import KeyCombo from "../../components/KeyCombo";
import Overlay from "../../components/Overlay";
import cx from "../../lib/cx";
import searchRecords from "../../lib/search";
import { selectProducts } from "../inventory/inventorySlice";
import { buildCommands, productCommands } from "./commands";

const PRODUCT_LIMIT = 5;
const EMPTY_QUERY_LIMIT = 8;
const SEARCH_FIELDS = ["label", "keywords", "group"];

const FOOTER_HINTS = [
  { combo: "ArrowDown", label: "move" },
  { combo: shortcuts.submit, label: "run" },
  { combo: shortcuts.close, label: "close" },
];

export default function CommandPalette({ onClose }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const products = useSelector(selectProducts);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);

  const results = useMemo(() => {
    const commands = buildCommands({ navigate, dispatch });
    if (!query.trim()) return commands.slice(0, EMPTY_QUERY_LIMIT);
    const matchingProducts = searchRecords(products, query, ["name", "sku"]).slice(0, PRODUCT_LIMIT);
    return [...searchRecords(commands, query, SEARCH_FIELDS), ...productCommands({ products: matchingProducts, navigate, dispatch })];
  }, [query, products, navigate, dispatch]);

  const run = (command) => {
    onClose();
    command.run();
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setCursor((current) => (current + step + results.length) % Math.max(results.length, 1));
    } else if (event.key === "Enter" && results[cursor]) {
      event.preventDefault();
      run(results[cursor]);
    }
  };

  return (
    <Overlay
      label="Command palette"
      onClose={onClose}
      className="z-palette items-start justify-center md:p-6 md:pt-[8vh]"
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
          className="h-full flex-1 bg-transparent font-text text-[calc(17px*var(--fs-ui))] text-text focus-visible:outline-none"
        />
      </label>
      <ul role="listbox" aria-label="Results" className="min-h-0 flex-1 overflow-y-auto p-1.5">
        {results.map((command, index) => {
          const firstInGroup = index === 0 || results[index - 1].group !== command.group;
          return (
            <li key={command.id} role="presentation">
              {firstInGroup && <p className="px-2.5 pb-1 pt-2.5 font-sans text-overline uppercase text-text-muted">{command.group}</p>}
              <button
                type="button"
                role="option"
                aria-selected={index === cursor}
                onMouseMove={() => setCursor(index)}
                onClick={() => run(command)}
                className={cx("flex min-h-11 w-full items-center gap-3 rounded-sm px-2.5 py-1.5 text-left", index === cursor && "bg-accent-soft")}
              >
                <span className="min-w-0 flex-1 font-text text-table text-text">
                  <HighlightedText text={command.label} query={query} />
                </span>
                {command.detail && <span className="font-sans text-caption text-text-muted">{command.detail}</span>}
                {command.shortcut && <KeyCombo combo={command.shortcut} />}
              </button>
            </li>
          );
        })}
        {results.length === 0 && <li className="px-3 py-8 text-center font-sans text-body-sm text-text-muted">Nothing matches “{query}”.</li>}
      </ul>
      <footer className="hidden gap-4 border-t bg-surface-sunken px-4 py-2.5 font-sans text-caption text-text-muted md:flex">
        {FOOTER_HINTS.map(({ combo, label }) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            <KeyCombo combo={combo} />
            {label}
          </span>
        ))}
      </footer>
    </Overlay>
  );
}
