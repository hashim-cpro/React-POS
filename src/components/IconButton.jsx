import Button from "./Button";

export default function IconButton({ label, variant = "ghost", ...props }) {
  return <Button variant={variant} size="icon" aria-label={label} title={label} {...props} />;
}
