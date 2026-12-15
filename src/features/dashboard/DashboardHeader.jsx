import { PlusIcon } from "@heroicons/react/24/outline";
import { format, formatDistanceStrict } from "date-fns";
import { Link } from "react-router-dom";
import { shortcuts } from "../../app/shortcuts";
import Button from "../../components/Button";
import { billNumber } from "../sales/salesSlice";

const lastSaleText = (sale, now) =>
  sale ? `last sale ${billNumber(sale)}, ${formatDistanceStrict(new Date(sale.date), now).replace("minutes", "min").replace("minute", "min")} ago` : "no sales yet";

export default function DashboardHeader({ now, lastSale }) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <p className="font-sans text-caption text-text-muted">
        {format(now, "EEE d MMM · HH:mm")} · {lastSaleText(lastSale, now)}
      </p>
      <span className="flex-1" />
      <div className="flex flex-wrap items-center gap-2.5">
        <Button as={Link} to="/expenses" size="sm">
          Add expense
        </Button>
        <Button as={Link} to="/purchases" size="sm">
          Add purchase
        </Button>
        <Button as={Link} to="/sales" variant="primary" size="sm" icon={PlusIcon} shortcut={shortcuts.newSale}>
          New sale
        </Button>
      </div>
    </div>
  );
}
