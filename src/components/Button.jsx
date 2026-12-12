import cx from "../lib/cx";

const variants = {
  primary: "btn-primary",
  secondary: "btn-secondary",
};

export default function Button({ variant = "primary", type = "button", className, ...props }) {
  return <button type={type} className={cx("btn", variants[variant], className)} {...props} />;
}
