import { forwardRef } from "react";
import cx from "../../lib/cx";
import KeyCombo from "./KeyCombo";

const SuggestionList = forwardRef(function SuggestionList({ id, label, items, cursor, onPick, onHover, className }, ref) {
  return (
    <ul
      ref={ref}
      id={id}
      role="listbox"
      aria-label={label}
      className={cx("rounded-md border bg-surface-raised p-1.5 shadow-popover contrast:border-2", className)}
    >
      {items.map((item, index) => {
        const combo = item.combo ?? (index === cursor ? "Enter" : null);
        return (
          <li
            key={item.key}
            id={`${id}-${index}`}
            role="option"
            aria-selected={index === cursor}
            onMouseDown={(event) => {
              event.preventDefault();
              onPick(index);
            }}
            onMouseEnter={() => onHover?.(index)}
            className={cx("flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-2.5 py-1.5 text-text", index === cursor && "bg-accent-soft")}
          >
            <div className="flex min-w-0 flex-1 flex-col">{item.content}</div>
            {combo && <KeyCombo combo={combo} />}
          </li>
        );
      })}
    </ul>
  );
});

export default SuggestionList;
