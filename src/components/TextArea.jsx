import { forwardRef } from "react";
import cx from "../lib/cx";
import { fieldSurface } from "./fieldStyles";

const TextArea = forwardRef(function TextArea({ className, ...props }, ref) {
  return <textarea ref={ref} rows="3" className={cx(fieldSurface, "block px-3 py-2 font-text focus-visible:outline-none", className)} {...props} />;
});

export default TextArea;
