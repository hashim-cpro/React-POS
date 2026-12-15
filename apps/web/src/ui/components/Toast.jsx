import { useEffect, useMemo } from "react";
import { CheckIcon, ExclamationTriangleIcon, XMarkIcon } from "@heroicons/react/24/outline";
import useShortcut from "../hooks/useShortcut";
import cx from "../../lib/cx";
import Button from "./Button";

const isEmptyField = (target) => !target.value;

export default function Toast({ message, tone = "success", icon, actions = [], duration, onDismiss }) {
  const lasting = tone !== "error";
  const Icon = icon ?? (lasting ? CheckIcon : ExclamationTriangleIcon);

  useEffect(() => {
    if (!lasting) return undefined;
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [lasting, duration, onDismiss]);

  const run = (action) => {
    action.onClick();
    onDismiss();
  };

  const comboKey = actions.map((action) => action.shortcut).join("|");
  const combos = useMemo(() => comboKey.split("|").filter(Boolean), [comboKey]);
  useShortcut(combos, (_, combo) => run(actions.find((action) => action.shortcut === combo)), { inFields: isEmptyField });

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 bottom-[calc(var(--size-bottombar)+16px+env(safe-area-inset-bottom))] z-toast flex justify-center md:bottom-6"
    >
      <div className="pointer-events-auto relative flex min-h-12 w-full max-w-[520px] items-center gap-3 overflow-hidden rounded-md bg-inverse py-2 pl-4 pr-2 text-on-inverse shadow-popover md:w-auto md:min-w-[440px]">
        <Icon className={cx("h-5 w-5 shrink-0", lasting ? "text-success" : "text-danger")} aria-hidden="true" />
        <p className="min-w-0 flex-1 font-text text-body">{message}</p>
        {actions.map((action) => (
          <Button key={action.label} variant="inverse" size="sm" shortcut={action.shortcut} onClick={() => run(action)}>
            {action.label}
          </Button>
        ))}
        <Button variant="inverse" size="sm" icon={XMarkIcon} aria-label="Dismiss" onClick={onDismiss} />
        {lasting && (
          <span
            className="absolute bottom-0 left-0 h-[3px] w-full origin-left animate-timer bg-accent"
            style={{ "--timer": `${duration}ms` }}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}
