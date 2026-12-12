import cx from "../lib/cx";
import Spinner from "./Spinner";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50";

const variants = {
  primary: "bg-primary text-on-primary hover:bg-primary/90",
  accent: "bg-accent text-on-accent hover:bg-accent/90",
  secondary: "border border-border bg-surface text-content hover:bg-surface-muted",
  danger: "bg-danger text-on-danger hover:bg-danger/90",
  ghost: "text-content-muted hover:bg-primary/10 hover:text-content",
  "ghost-danger": "text-danger hover:bg-danger/10",
  link: "text-primary hover:underline",
};

const sizes = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
  lg: "px-6 py-3",
  icon: "p-2",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  size = "md",
  icon: Icon,
  loading = false,
  block = false,
  disabled,
  className,
  children,
  ...props
}) {
  const isButton = Component === "button";
  return (
    <Component
      type={isButton ? "button" : undefined}
      disabled={isButton ? disabled || loading : undefined}
      className={cx(base, variants[variant], sizes[size], block && "w-full", className)}
      {...props}
    >
      {loading ? <Spinner /> : Icon && <Icon className="h-5 w-5 shrink-0" />}
      {children}
    </Component>
  );
}
