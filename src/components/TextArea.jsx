import cx from "../lib/cx";

export default function TextArea({ className, ...props }) {
  return <textarea rows="3" className={cx("input", className)} {...props} />;
}
