import { Link } from "react-router-dom";
import cx from "../../lib/cx";

export default function TextLink({ to, className, ...props }) {
  const Tag = to ? Link : "button";
  return (
    <Tag
      to={to}
      type={to ? undefined : "button"}
      className={cx("font-sans text-label-sm text-accent-text hover:underline", className)}
      {...props}
    />
  );
}
