import cx from "../../../lib/cx";

const shapes = {
  table: (
    <>
      <rect x="2" y="3" width="12" height="10" rx="1.5" />
      <path d="M2 6.5h12M2 9.8h12M6 6.5V13" />
    </>
  ),
  grid: (
    <>
      <rect x="2" y="2.5" width="5" height="5" rx="1" />
      <rect x="9" y="2.5" width="5" height="5" rx="1" />
      <rect x="2" y="9.5" width="5" height="5" rx="1" />
      <rect x="9" y="9.5" width="5" height="5" rx="1" />
    </>
  ),
  board: (
    <>
      <rect x="2" y="3" width="3.4" height="10" rx="1" />
      <rect x="6.3" y="3" width="3.4" height="7" rx="1" />
      <rect x="10.6" y="3" width="3.4" height="5" rx="1" />
    </>
  ),
  list: (
    <>
      <path d="M5.5 4h8.5M5.5 8h8.5M5.5 12h8.5" />
      <circle cx="2.6" cy="4" r=".6" />
      <circle cx="2.6" cy="8" r=".6" />
      <circle cx="2.6" cy="12" r=".6" />
    </>
  ),
  chart: <path d="M2 13.5h12M4 11V8M7 11V4.5M10 11V7M13 11V3" />,
};

export default function ViewGlyph({ layout, className }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={cx("inline-block h-4 w-4 shrink-0 fill-none stroke-current stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round]", className)}
    >
      {shapes[layout] ?? shapes.table}
    </svg>
  );
}
