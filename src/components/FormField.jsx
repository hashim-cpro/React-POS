import cx from "../lib/cx";
import Input from "./Input";
import Label from "./Label";

const layouts = {
  form: { label: "", control: "mt-1" },
  filter: { label: "mb-1", control: "" },
};

export default function FormField({ label, layout = "form", as: Control = Input, className, controlClassName, ...props }) {
  return (
    <div className={className}>
      <Label className={layouts[layout].label}>{label}</Label>
      <Control className={cx(layouts[layout].control, controlClassName)} {...props} />
    </div>
  );
}
