import { BanknotesIcon, ExclamationTriangleIcon, PauseIcon, TruckIcon } from "@heroicons/react/24/outline";
import { formatDistanceStrict } from "date-fns";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { shortcuts } from "../../app/shortcuts";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import Card from "../../components/Card";
import { countLabel, formatMoney } from "../../../lib/format";
import useShortcut from "../../hooks/useShortcut";
import { sumBy } from "../../../lib/math";
import { recallHeld } from "../sales/cartSlice";
import NeedsYouRow from "./NeedsYouRow";

const NAMED = 3;

const listNames = (names) => (names.length > NAMED ? `${names.slice(0, NAMED).join(", ")} and ${names.length - NAMED} more` : names.join(", "));

const stockItems = (lowStock) => {
  if (!lowStock.length) return [];
  const out = lowStock.filter((product) => product.quantity <= 0).length;
  const low = lowStock.length - out;
  const title = [low && `${low} low on stock`, out && `${out} out`].filter(Boolean).join(" · ");
  return [
    {
      key: "stock",
      icon: ExclamationTriangleIcon,
      tone: out ? "danger" : "warning",
      title,
      meta: listNames(lowStock.map((product) => product.name)),
      action: (
        <Button as={Link} to="/purchases" state={{ restock: lowStock.map((product) => product.id) }} size="sm">
          Start purchase
        </Button>
      ),
    },
  ];
};

const creditItems = (credit) =>
  credit.overdue.length
    ? [
        {
          key: "credit",
          icon: BanknotesIcon,
          tone: "danger",
          title: `Credit overdue · ${formatMoney(credit.overdueTotal)}`,
          meta: listNames(credit.overdue.map((entry) => `${entry.name} ${entry.days} days`)),
          action: (
            <Button as={Link} to="/sales/history" variant="ghost" size="sm">
              View
            </Button>
          ),
        },
      ]
    : [];

const heldItems = (held, now, onRecall) => {
  if (!held.length) return [];
  const [latest] = held;
  const who = latest.partyName ? ` for ${latest.partyName}` : " at the till";
  return [
    {
      key: "held",
      icon: PauseIcon,
      tone: "info",
      title: `${countLabel(held.length, "held sale")} · ${formatMoney(sumBy(held, (entry) => entry.total))}`,
      meta: `Parked ${formatDistanceStrict(new Date(latest.createdAt), now)} ago${who}`,
      action: (
        <Button variant="ghost" size="sm" shortcut={shortcuts.recallHeld} onClick={onRecall}>
          Recall
        </Button>
      ),
    },
  ];
};

const billItems = (bills) =>
  bills.length
    ? [
        {
          key: "bills",
          icon: TruckIcon,
          tone: "plain",
          title: `${countLabel(bills.length, "purchase bill")} unpaid · ${formatMoney(sumBy(bills, (bill) => bill.balance))}`,
          meta: listNames(bills.map((bill) => `${bill.supplier || "No supplier"} ${formatMoney(bill.balance)}`)),
          action: (
            <Button as={Link} to="/purchases/bills?view=purchases-unpaid" variant="ghost" size="sm">
              Open
            </Button>
          ),
        },
      ]
    : [];

export default function NeedsYouCard({ data, now }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const recall = () => {
    dispatch(recallHeld(data.held[0]));
    navigate("/sales");
  };
  useShortcut(shortcuts.recallHeld, recall, { enabled: data.held.length > 0 });
  const items = [...stockItems(data.lowStock), ...creditItems(data.kpis.credit), ...heldItems(data.held, now, recall), ...billItems(data.unpaidBills)];
  return (
    <Card padding="none" className="flex min-h-0 flex-col p-4 lg:p-5">
      <div className="mb-2 flex items-center gap-3">
        <h2 className="font-sans text-title-2 text-text">Needs you</h2>
        {items.length > 0 && (
          <Badge tone="accent" dot={false}>
            {items.length}
          </Badge>
        )}
      </div>
      {items.length ? (
        <ul className="min-h-0 overflow-y-auto">
          {items.map(({ key, action, ...item }) => (
            <NeedsYouRow key={key} {...item}>
              {action}
            </NeedsYouRow>
          ))}
        </ul>
      ) : (
        <p className="border-t py-2.5 font-sans text-body-sm text-text-muted">Nothing is waiting on you.</p>
      )}
    </Card>
  );
}
