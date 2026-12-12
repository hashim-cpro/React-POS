import Card from "../../components/Card";
import cx from "../../lib/cx";

export default function StatCard({ title, value, icon: Icon, alert = false }) {
  return (
    <Card className={cx("p-6", alert && "ring-2 ring-warning")}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-text-secondary text-sm">{title}</p>
          <p className="text-text-primary text-2xl font-bold mt-1">{value}</p>
        </div>
        <div className={alert ? "text-warning" : "text-text-tertiary"}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </Card>
  );
}
