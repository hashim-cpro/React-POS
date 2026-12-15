import cx from "../../../lib/cx";

export default function ThemeSwatch({ theme, selected, onSelect }) {
  return (
    <button type="button" role="radio" aria-checked={selected} onClick={() => onSelect(theme.id)} className="flex flex-col items-center gap-1.5 rounded-md">
      <span className={cx("block overflow-hidden rounded-md", selected ? "border-2 border-accent" : "border")}>
        <span data-theme={theme.id} className={cx("flex gap-1 bg-canvas p-1.5", selected ? "h-[60px] w-[92px]" : "h-[62px] w-[94px]")}>
          <span className="flex w-[18px] justify-center rounded-[3px] border bg-surface pt-3.5">
            <span className="h-2 w-2.5 rounded-[2px] bg-accent" />
          </span>
          <span className="flex flex-1 items-end rounded-[3px] border bg-surface p-1">
            <span className="h-[7px] flex-1 rounded-[2px] bg-accent" />
          </span>
        </span>
      </span>
      <span className={cx("font-sans text-[12px] leading-4 text-text", selected ? "font-semibold" : "font-normal")}>{theme.name}</span>
    </button>
  );
}
