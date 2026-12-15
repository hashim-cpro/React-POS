import cx from "../../lib/cx";
import { softTones } from "./tones";

export default function Alert({ tone = "danger", className, children }) {
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cx("rounded-md px-3 py-2.5 font-sans text-body-sm", softTones[tone], className)}>
      {children}
    </div>
  );
}
