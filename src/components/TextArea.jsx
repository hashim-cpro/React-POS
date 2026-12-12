import cx from "../lib/cx";
import { fieldClass } from "./fieldClass";

export default function TextArea({ rows = 3, className, ...props }) {
  return <textarea rows={rows} className={cx(fieldClass, className)} {...props} />;
}
