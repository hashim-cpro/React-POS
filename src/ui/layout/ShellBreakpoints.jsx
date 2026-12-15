import cx from "../../lib/cx";

const SHOWN_FROM = { sm: "@sm:block", md: "@md:block", lg: "@lg:block", xl: "@xl:block", "2xl": "@2xl:block" };

export default function ShellBreakpoints() {
  return Object.entries(SHOWN_FROM).map(([name, shown]) => (
    <span key={name} data-shell-breakpoint={name} aria-hidden="true" className={cx("pointer-events-none invisible absolute hidden h-px w-px", shown)} />
  ));
}
