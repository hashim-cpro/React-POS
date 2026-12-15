import { forwardRef, useId } from "react";
import { appConfig } from "../../../lib/appConfig";
import Field from "../../components/Field";
import { affixText, fieldSurface } from "../../components/fieldStyles";
import cx from "../../../lib/cx";

const ReceivedField = forwardRef(function ReceivedField({ label, hint, ...props }, ref) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <span className={cx(fieldSurface(), "flex h-14 items-center gap-2 px-3")}>
        <span className={affixText}>{appConfig.currencySymbol}</span>
        <input
          ref={ref}
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          onFocus={(event) => event.target.select()}
          className="h-full min-w-0 flex-1 bg-transparent text-right font-sans text-[calc(24px*var(--fs-cart))] font-medium tabular-nums focus-visible:outline-none"
          {...props}
        />
      </span>
    </Field>
  );
});

export default ReceivedField;
