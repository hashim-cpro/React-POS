import Button from "./Button";

export default function ToggleButton({ active, ...props }) {
  return <Button variant={active ? "primary" : "secondary"} aria-pressed={active} {...props} />;
}
