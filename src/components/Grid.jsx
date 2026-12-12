import cx from "../lib/cx";

const layouts = {
  1: "",
  2: "sm:grid-cols-2",
  3: "md:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
};

export default function Grid({ columns = 2, className, children }) {
  return <div className={cx("grid grid-cols-1 gap-4", layouts[columns], className)}>{children}</div>;
}
