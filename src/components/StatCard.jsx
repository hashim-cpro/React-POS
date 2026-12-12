import cx from "../lib/cx";
import Card from "./Card";
import Text from "./Text";
import { tones } from "./tones";

export default function StatCard({ label, value, icon: Icon, tone = "neutral" }) {
  return (
    <Card className={tones[tone].ring}>
      <div className="flex items-center justify-between gap-4 p-2">
        <div>
          <Text variant="muted">{label}</Text>
          <Text variant="value" className="mt-1">
            {value}
          </Text>
        </div>
        {Icon && <Icon className={cx("h-6 w-6", tones[tone].text)} />}
      </div>
    </Card>
  );
}
