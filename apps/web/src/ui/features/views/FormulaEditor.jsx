import { useMemo, useState } from "react";
import { CheckIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import cx from "../../../lib/cx";
import { queryWords } from "../../../lib/search";
import { tokenizeFormula } from "../../../lib/formula";
import FormulaToken from "./FormulaToken";

const OPERATOR_KEYS = "+-−*×/÷()";

const commitDraft = (tokens, draft, fields) => {
  const text = draft.trim();
  if (!text) return tokens;
  return [...tokens, ...tokenizeFormula(text, fields).map((token) => (token.type === "field" ? { type: "field", id: token.id } : { type: token.type, text: token.text }))];
};

export default function FormulaEditor({ fields, fieldsById, tokens, draft, check, onChange }) {
  const [focused, setFocused] = useState(false);
  const words = queryWords(draft);
  const suggestions = useMemo(
    () => (words.length ? fields.filter((field) => words.every((word) => field.name.toLowerCase().includes(word))).slice(0, 6) : []),
    [fields, words]
  );

  const pick = (field) => onChange([...tokens, { type: "field", id: field.id }], "");

  const type = (value) => {
    const last = value.at(-1);
    if (last && OPERATOR_KEYS.includes(last)) {
      onChange([...commitDraft(tokens, value.slice(0, -1), fields), ...tokenizeFormula(last, []).map((token) => ({ type: token.type, text: token.text }))], "");
      return;
    }
    const exact = fields.find((field) => field.name.toLowerCase() === value.trim().toLowerCase());
    if (exact && value.endsWith(" ")) onChange([...tokens, { type: "field", id: exact.id }], "");
    else onChange(tokens, value);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Backspace" && !draft && tokens.length) {
      event.preventDefault();
      onChange(tokens.slice(0, -1), "");
    } else if ((event.key === "Enter" || event.key === "Tab") && suggestions.length) {
      event.preventDefault();
      event.stopPropagation();
      pick(suggestions[0]);
    }
  };

  return (
    <div className="relative flex flex-col gap-1.5">
      <label
        className={cx(
          "flex min-h-[72px] cursor-text flex-wrap content-start items-center gap-1.5 rounded-md border bg-surface px-3 py-2.5 font-mono text-body text-text",
          focused ? "border-accent shadow-[0_0_0_3px_var(--accent-ghost)]" : "border-border-strong"
        )}
      >
        {tokens.map((token, index) => (
          <FormulaToken key={index} token={token} fieldsById={fieldsById} />
        ))}
        <input
          value={draft}
          aria-label="Formula"
          placeholder={tokens.length ? "" : "Price − Cost"}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(event) => type(event.target.value)}
          onKeyDown={handleKeyDown}
          className="min-w-[60px] flex-1 bg-transparent font-mono placeholder:text-text-placeholder focus-visible:outline-none"
        />
      </label>
      {focused && suggestions.length > 0 && (
        <ul role="listbox" className="absolute left-0 top-[76px] z-popover w-full rounded-md border bg-surface-raised p-1 shadow-popover">
          {suggestions.map((field, index) => (
            <li key={field.id} role="option" aria-selected={index === 0}>
              <button
                type="button"
                onMouseDown={(event) => {
                  event.preventDefault();
                  pick(field);
                }}
                className={cx("flex h-8 w-full items-center rounded-sm px-2 font-sans text-label font-normal text-text hover:bg-accent-ghost", index === 0 && "bg-accent-soft")}
              >
                {field.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      {check && (
        <span className={cx("flex items-center gap-1.5 font-sans text-caption font-medium", check.ok ? "text-success-text" : "text-danger-text")}>
          {check.ok ? <CheckIcon className="h-4 w-4" aria-hidden="true" /> : <ExclamationTriangleIcon className="h-4 w-4" aria-hidden="true" />}
          {check.message}
        </span>
      )}
    </div>
  );
}
