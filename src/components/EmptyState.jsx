import cx from "../lib/cx";
import Text from "./Text";

export default function EmptyState({ className, children }) {
  return (
    <Text variant="muted" className={cx("col-span-full py-6 text-center", className)}>
      {children}
    </Text>
  );
}
