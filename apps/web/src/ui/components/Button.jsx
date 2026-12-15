import { forwardRef } from "react";
import cx from "../../lib/cx";
import KeyCombo from "./KeyCombo";

const variants = {
  primary: "border-transparent bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-pressed",
  secondary: "border-border-strong bg-surface text-text hover:bg-accent-ghost",
  ghost: "border-transparent bg-transparent text-text-secondary hover:bg-accent-ghost hover:text-text",
  danger: "border-transparent bg-danger-strong text-on-accent",
  inverse: "border-transparent bg-transparent text-on-inverse hover:bg-accent-ghost",
};

const sizes = {
  sm: { box: "h-control-sm text-label-sm [[data-density=large]_&]:text-[calc(16px*var(--fs-ui))]", padding: "px-3", square: "w-control-sm", icon: "h-4 w-4" },
  md: { box: "h-control-md text-label [[data-density=large]_&]:text-[calc(16px*var(--fs-ui))]", padding: "px-4", square: "w-control-md", icon: "h-5 w-5" },
  lg: { box: "h-control-lg text-label [[data-density=large]_&]:text-[calc(16px*var(--fs-ui))]", padding: "px-5", square: "w-control-lg", icon: "h-5 w-5" },
  xl: { box: "h-control-xl rounded-lg text-label-lg [[data-density=large]_&]:text-[calc(20px*var(--fs-ui))]", padding: "px-6", square: "w-control-xl", icon: "h-6 w-6" },
};

const KEY_TONES = { primary: "inherit", danger: "inherit", inverse: "inherit" };

const Button = forwardRef(function Button(
  { as: Tag = "button", variant = "secondary", size = "md", icon: Icon, shortcut, block = false, type = "button", className, children, ...props },
  ref
) {
  const { box, padding, square, icon } = sizes[size];
  return (
    <Tag
      ref={ref}
      type={Tag === "button" ? type : undefined}
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md border font-sans font-medium transition-colors duration-instant disabled:cursor-not-allowed disabled:opacity-[0.45] max-lg:min-h-touch-min",
        variants[variant],
        box,
        Icon && !children ? square : padding,
        block && "w-full",
        className
      )}
      {...props}
    >
      {Icon && <Icon className={icon} aria-hidden="true" />}
      {children}
      {shortcut && <KeyCombo combo={shortcut} tone={KEY_TONES[variant]} className={block ? "ml-auto" : "ml-1"} />}
    </Tag>
  );
});

export default Button;
