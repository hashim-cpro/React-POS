import cx from "../lib/cx";

export default function Input({ type = "text", className, ...props }) {
  return <input type={type} className={cx("input", className)} {...props} />;
}
