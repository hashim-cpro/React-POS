import { CalendarIcon } from "@heroicons/react/24/outline";
import Input from "../../components/Input";
import cx from "../../lib/cx";

export default function MonthPicker({ className, ...props }) {
  return <Input type="month" size="sm" icon={CalendarIcon} aria-label="Month" className={cx("w-[190px]", className)} {...props} />;
}
