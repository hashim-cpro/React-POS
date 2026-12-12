import cx from "../lib/cx";
import Input from "./Input";
import Text from "./Text";

export default function FormField({ label, as: Control = Input, className, ...props }) {
  return (
    <label className={cx("block space-y-1", className)}>
      <Text as="span" variant="label">
        {label}
      </Text>
      <Control {...props} />
    </label>
  );
}
